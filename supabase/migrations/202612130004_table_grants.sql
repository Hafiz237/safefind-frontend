-- Table grants are still required even when RLS is enabled or service_role bypasses RLS.
-- RLS policies continue to limit authenticated users to their permitted rows.
grant select, insert, update, delete on table public.reports to authenticated;
grant select, update on table public.profiles to authenticated;
grant select on table public.matches to authenticated;
grant select, insert on table public.messages to authenticated;

-- The create-match Edge Function uses service_role only for these operations.
grant select on table public.reports to service_role;
grant select, insert on table public.matches to service_role;
