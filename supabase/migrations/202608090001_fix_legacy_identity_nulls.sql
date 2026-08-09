begin;

alter table public.findings
  drop constraint if exists legacy_identity;

create unique index if not exists findings_legacy_identity_unique_idx
  on public.findings (legacy_source_workbook, legacy_source_row)
  where legacy_source_workbook is not null
    and legacy_source_row is not null;

commit;
