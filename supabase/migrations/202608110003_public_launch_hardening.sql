begin;

-- Evidence state is authoritative only after server-side storage verification.
-- Authenticated clients cannot mutate evidence rows directly. The application
-- validates ownership first, then uses its server-only service credential.
drop policy if exists evidence_draft_write on public.closure_evidence;

drop policy if exists submissions_draft_update on public.closure_submissions;

create policy submissions_draft_update on public.closure_submissions
for update
using (
  submitted_by = auth.uid()
  and status = 'DRAFT'
  and public.current_profile_role() = 'CONTRACTOR'
  and exists (
    select 1
    from public.findings f
    where f.id = finding_id
      and public.can_access_company(f.company_id)
  )
)
with check (
  submitted_by = auth.uid()
  and status = 'DRAFT'
  and public.current_profile_role() = 'CONTRACTOR'
  and exists (
    select 1
    from public.findings f
    where f.id = finding_id
      and public.can_access_company(f.company_id)
  )
);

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

commit;
