-- Run this after the initial schema query. Pending/rejected matches must not
-- grant either participant access to the match or its messages.
create or replace function public.is_match_participant(_match_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.matches m
    join public.reports lost_report
      on lost_report.id = m.lost_report_id
    join public.reports found_report
      on found_report.id = m.found_report_id
    where m.id = _match_id
      and m.status in ('disetujui', 'selesai')
      and (
        lost_report.user_id = (select auth.uid())
        or found_report.user_id = (select auth.uid())
      )
  );
$$;

revoke all on function public.is_match_participant(uuid) from public, anon;
grant execute on function public.is_match_participant(uuid) to authenticated;
