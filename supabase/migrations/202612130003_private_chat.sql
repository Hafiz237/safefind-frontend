-- Store who initiated each private-chat request.
alter table public.matches
  add column if not exists requested_by uuid references auth.users(id) on delete set null;

-- Existing pending rows have no known requester and cannot be safely approved.
update public.matches
  set status = 'ditolak'
  where status = 'menunggu' and requested_by is null;

-- Match participants may see their own pending request, but only approved/completed
-- participants can read messages (see is_match_participant in migration 001).
create or replace function public.is_match_party(_match_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.matches m
    join public.reports lost_report on lost_report.id = m.lost_report_id
    join public.reports found_report on found_report.id = m.found_report_id
    where m.id = _match_id
      and (
        lost_report.user_id = (select auth.uid())
        or found_report.user_id = (select auth.uid())
      )
  );
$$;

revoke all on function public.is_match_party(uuid) from public, anon;
grant execute on function public.is_match_party(uuid) to authenticated;

drop policy if exists "Participants can read matches" on public.matches;
drop policy if exists "Match parties can read their matches" on public.matches;
create policy "Match parties can read their matches"
  on public.matches for select
  to authenticated
  using (public.is_match_party(id));

-- Return only safe report details for matches involving the current user.
create or replace function public.get_my_matches()
returns table (
  id uuid,
  status text,
  requested_by_me boolean,
  my_report_id uuid,
  my_report_jenis text,
  my_report_nama text,
  other_report_id uuid,
  other_report_jenis text,
  other_report_nama text,
  other_report_kategori text,
  other_report_lokasi text,
  other_report_waktu text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    m.id,
    m.status,
    m.requested_by = (select auth.uid()),
    case when lost_report.user_id = (select auth.uid()) then lost_report.id else found_report.id end,
    case when lost_report.user_id = (select auth.uid()) then lost_report.jenis else found_report.jenis end,
    case when lost_report.user_id = (select auth.uid()) then lost_report.nama_barang else found_report.nama_barang end,
    case when lost_report.user_id = (select auth.uid()) then found_report.id else lost_report.id end,
    case when lost_report.user_id = (select auth.uid()) then found_report.jenis else lost_report.jenis end,
    case when lost_report.user_id = (select auth.uid()) then found_report.nama_barang else lost_report.nama_barang end,
    case when lost_report.user_id = (select auth.uid()) then found_report.kategori else lost_report.kategori end,
    case when lost_report.user_id = (select auth.uid()) then found_report.lokasi else lost_report.lokasi end,
    case when lost_report.user_id = (select auth.uid()) then found_report.waktu_kejadian else lost_report.waktu_kejadian end,
    m.created_at
  from public.matches m
  join public.reports lost_report on lost_report.id = m.lost_report_id
  join public.reports found_report on found_report.id = m.found_report_id
  where lost_report.user_id = (select auth.uid())
     or found_report.user_id = (select auth.uid())
  order by m.created_at desc;
$$;

revoke all on function public.get_my_matches() from public, anon;
grant execute on function public.get_my_matches() to authenticated;

-- Only the non-requesting report owner can approve or reject a chat request.
create or replace function public.respond_to_match(p_match_id uuid, p_approve boolean)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := (select auth.uid());
  match_record public.matches%rowtype;
  lost_owner_id uuid;
  found_owner_id uuid;
  next_status text;
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  select m.*
  into match_record
  from public.matches m
  where m.id = p_match_id
  for update;

  if not found then
    raise exception 'Match not found';
  end if;

  if match_record.status <> 'menunggu' or match_record.requested_by is null then
    raise exception 'This match request is no longer pending';
  end if;

  select lost_report.user_id, found_report.user_id
  into lost_owner_id, found_owner_id
  from public.reports lost_report
  join public.reports found_report on found_report.id = match_record.found_report_id
  where lost_report.id = match_record.lost_report_id;

  if current_user_id = match_record.requested_by then
    raise exception 'The requester cannot respond to their own request';
  end if;

  if current_user_id not in (lost_owner_id, found_owner_id)
     or match_record.requested_by not in (lost_owner_id, found_owner_id) then
    raise exception 'Only the other report owner can respond to this request';
  end if;

  if p_approve then
    next_status := 'disetujui';
    update public.matches
      set status = next_status, validated_at = now()
      where id = p_match_id;
    update public.reports
      set status = 'cocok'
      where id in (match_record.lost_report_id, match_record.found_report_id);
  else
    next_status := 'ditolak';
    update public.matches
      set status = next_status
      where id = p_match_id;
  end if;

  return next_status;
end;
$$;

revoke all on function public.respond_to_match(uuid, boolean) from public, anon;
grant execute on function public.respond_to_match(uuid, boolean) to authenticated;

-- A participant may close an approved handoff; history remains readable but sending stops.
create or replace function public.complete_match(p_match_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := (select auth.uid());
  match_record public.matches%rowtype;
  lost_owner_id uuid;
  found_owner_id uuid;
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  select m.*
  into match_record
  from public.matches m
  where m.id = p_match_id
  for update;

  if not found or match_record.status <> 'disetujui' then
    raise exception 'Only an approved, open chat can be completed';
  end if;

  select lost_report.user_id, found_report.user_id
  into lost_owner_id, found_owner_id
  from public.reports lost_report
  join public.reports found_report on found_report.id = match_record.found_report_id
  where lost_report.id = match_record.lost_report_id;

  if current_user_id not in (lost_owner_id, found_owner_id) then
    raise exception 'Only match participants can complete this handoff';
  end if;

  update public.matches set status = 'selesai' where id = p_match_id;
  update public.reports
    set status = 'selesai'
    where id in (match_record.lost_report_id, match_record.found_report_id);

  return 'selesai';
end;
$$;

revoke all on function public.complete_match(uuid) from public, anon;
grant execute on function public.complete_match(uuid) to authenticated;

-- Keep message history readable after handoff, but block new messages once completed.
create or replace function public.is_chat_open(_match_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.matches m
    join public.reports lost_report on lost_report.id = m.lost_report_id
    join public.reports found_report on found_report.id = m.found_report_id
    where m.id = _match_id
      and m.status = 'disetujui'
      and (
        lost_report.user_id = (select auth.uid())
        or found_report.user_id = (select auth.uid())
      )
  );
$$;

revoke all on function public.is_chat_open(uuid) from public, anon;
grant execute on function public.is_chat_open(uuid) to authenticated;

drop policy if exists "Participants can send messages" on public.messages;
drop policy if exists "Participants can send messages in open chats" on public.messages;
create policy "Participants can send messages in open chats"
  on public.messages for insert
  to authenticated
  with check (
    sender_id = (select auth.uid())
    and public.is_chat_open(match_id)
  );

-- Enable private inbox and message updates through Supabase Realtime if available.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
    ) then
      alter publication supabase_realtime add table public.messages;
    end if;

    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'matches'
    ) then
      alter publication supabase_realtime add table public.matches;
    end if;
  end if;
end;
$$;
