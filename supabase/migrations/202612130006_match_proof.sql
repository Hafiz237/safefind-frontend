-- Bukti kepemilikan saat mengajukan obrolan + tutup laporan + tolak otomatis permintaan lain.
-- Jalankan setelah migration 001-005.

-- 1) Kolom bukti pada permintaan obrolan
alter table public.matches add column if not exists proof_text text;

alter table public.matches drop constraint if exists matches_proof_text_length;
alter table public.matches
  add constraint matches_proof_text_length
  check (proof_text is null or char_length(proof_text) between 10 and 1000);

-- 2) get_my_matches: tambah bukti dan ciri rahasia MILIK SENDIRI (untuk dibandingkan penyetuju)
drop function if exists public.get_my_matches();
create function public.get_my_matches()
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
  created_at timestamptz,
  my_report_ciri text,
  proof_text text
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
    m.created_at,
    case when lost_report.user_id = (select auth.uid()) then lost_report.ciri_rahasia else found_report.ciri_rahasia end,
    m.proof_text
  from public.matches m
  join public.reports lost_report on lost_report.id = m.lost_report_id
  join public.reports found_report on found_report.id = m.found_report_id
  where lost_report.user_id = (select auth.uid())
     or found_report.user_id = (select auth.uid())
  order by m.created_at desc;
$$;

revoke all on function public.get_my_matches() from public, anon;
grant execute on function public.get_my_matches() to authenticated;

-- 3) respond_to_match: sama seperti migration 003, ditambah tolak otomatis permintaan lain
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
    -- Permintaan lain yang masih menunggu untuk salah satu laporan ini otomatis ditolak.
    update public.matches
      set status = 'ditolak'
      where id <> p_match_id
        and status = 'menunggu'
        and (
          lost_report_id in (match_record.lost_report_id, match_record.found_report_id)
          or found_report_id in (match_record.lost_report_id, match_record.found_report_id)
        );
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

-- 4) Tutup laporan sendiri dan tolak permintaan obrolan yang masih menunggu
create or replace function public.close_report(p_report_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := (select auth.uid());
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  update public.reports
    set status = 'ditutup'
    where id = p_report_id and user_id = current_user_id and status = 'aktif';

  if not found then
    raise exception 'Laporan tidak ditemukan, bukan milikmu, atau sudah tidak aktif';
  end if;

  update public.matches
    set status = 'ditolak'
    where status = 'menunggu'
      and (lost_report_id = p_report_id or found_report_id = p_report_id);

  return 'ditutup';
end;
$$;

revoke all on function public.close_report(uuid) from public, anon;
grant execute on function public.close_report(uuid) to authenticated;
