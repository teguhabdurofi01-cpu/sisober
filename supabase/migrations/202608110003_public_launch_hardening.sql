begin;

-- Evidence state is authoritative only after server-side storage verification.
-- Authenticated clients cannot mutate evidence rows directly. The application
-- validates ownership first, then uses its server-only service credential.
drop policy if exists evidence_draft_write on public.closure_evidence;

drop policy if exists submissions_draft_update on public.closure_submissions;

create or replace function public.protect_closure_submission_identity()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.id is distinct from old.id
     or new.finding_id is distinct from old.finding_id
     or new.submission_number is distinct from old.submission_number
     or new.submitted_by is distinct from old.submitted_by
     or new.created_at is distinct from old.created_at then
    raise exception 'Submission identity fields are immutable';
  end if;
  return new;
end;
$$;

drop trigger if exists closure_submission_identity_guard
on public.closure_submissions;

create trigger closure_submission_identity_guard
before update on public.closure_submissions
for each row execute function public.protect_closure_submission_identity();

revoke all on function public.protect_closure_submission_identity() from public;

create or replace function public.submit_closure_details(
  sid uuid,
  new_corrective_action text,
  new_completion_date date,
  new_submitter_note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  submission public.closure_submissions;
begin
  select * into submission
  from public.closure_submissions
  where id = sid
  for update;
  if not found or submission.submitted_by <> auth.uid() or submission.status <> 'DRAFT' then
    raise exception 'Proposal tidak ditemukan atau tidak dapat diubah';
  end if;
  if length(trim(new_corrective_action)) < 5 or length(new_corrective_action) > 2000 then
    raise exception 'Tindakan perbaikan harus berisi 5 sampai 2000 karakter';
  end if;
  if new_submitter_note is not null and length(new_submitter_note) > 1000 then
    raise exception 'Catatan maksimal 1000 karakter';
  end if;
  update public.closure_submissions
  set corrective_action = trim(new_corrective_action),
      completion_date = new_completion_date,
      submitter_note = nullif(trim(new_submitter_note), '')
  where id = sid;
  perform public.submit_closure(sid);
end;
$$;

revoke all on function public.submit_closure_details(uuid,text,date,text) from public;
grant execute on function public.submit_closure_details(uuid,text,date,text) to authenticated;

drop policy if exists findings_verifier_insert on public.findings;

create or replace function public.create_finding(
  finding_date date,
  company_id uuid,
  category_id uuid,
  section_id uuid,
  detailed_description text,
  unit_number text default null,
  location text default null,
  target_date date default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  created_id uuid;
  created_number text;
begin
  if public.current_profile_role() not in ('VERIFIER', 'SUPER_ADMIN') then
    raise exception 'Forbidden';
  end if;
  if length(trim(detailed_description)) < 2 or length(detailed_description) > 2000 then
    raise exception 'Deskripsi harus berisi 2 sampai 2000 karakter';
  end if;
  created_number := public.next_finding_number(extract(year from finding_date)::int);
  insert into public.findings(
    finding_number, finding_date, company_id, category_id, section_id,
    detailed_description, unit_number, location, target_date,
    current_status, evidence_requirement, source_type, created_by
  ) values (
    created_number, finding_date, company_id, category_id, section_id,
    detailed_description, nullif(trim(unit_number), ''), nullif(trim(location), ''), target_date,
    'OPEN', 'REQUIRED', 'WEB', auth.uid()
  ) returning id into created_id;
  return created_id;
end;
$$;

revoke all on function public.create_finding(date,uuid,uuid,uuid,text,text,text,date) from public;
grant execute on function public.create_finding(date,uuid,uuid,uuid,text,text,text,date) to authenticated;

drop policy if exists notification_own_update on public.notifications;

create or replace function public.mark_notification_read(notification_id uuid default null)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.notifications
  set read_at = coalesce(read_at, now())
  where recipient_user_id = auth.uid()
    and (notification_id is null or id = notification_id);
$$;

revoke all on function public.mark_notification_read(uuid) from public;
grant execute on function public.mark_notification_read(uuid) to authenticated;

commit;
