-- SafeFind: skema awal.
-- File ini disusun ulang dari kode aplikasi dan migration 001-005. Jalankan PERTAMA pada project
-- Supabase BARU (development). Untuk database produksi yang sudah berjalan, jangan dijalankan
-- sebelum dicocokkan dulu dengan skema yang sebenarnya.

-- ---------- Profil pengguna ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Isi profil untuk akun yang sudah ada sebelum trigger dibuat.
insert into public.profiles (id, full_name)
select u.id, coalesce(u.raw_user_meta_data ->> 'full_name', '')
from auth.users u
on conflict (id) do nothing;

-- ---------- Laporan ----------
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  jenis text not null check (jenis in ('hilang', 'temuan')),
  kategori text not null,
  nama_barang text not null,
  lokasi text not null,
  waktu_kejadian text not null,
  ciri_rahasia text not null,
  status text not null default 'aktif' check (status in ('aktif', 'cocok', 'selesai', 'ditutup')),
  created_at timestamptz not null default now()
);
create index if not exists reports_user_id_idx on public.reports (user_id);
create index if not exists reports_jenis_status_idx on public.reports (jenis, status);

-- ---------- Kecocokan ----------
create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  lost_report_id uuid not null references public.reports(id) on delete cascade,
  found_report_id uuid not null references public.reports(id) on delete cascade,
  status text not null default 'menunggu' check (status in ('menunggu', 'disetujui', 'ditolak', 'selesai')),
  validated_at timestamptz,
  created_at timestamptz not null default now(),
  unique (lost_report_id, found_report_id)
);
create index if not exists matches_lost_idx on public.matches (lost_report_id);
create index if not exists matches_found_idx on public.matches (found_report_id);

-- ---------- Pesan ----------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index if not exists messages_match_created_idx on public.messages (match_id, created_at);

-- ---------- Fungsi pembantu RLS (versi awal, diganti oleh migration 001) ----------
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
    join public.reports lost_report on lost_report.id = m.lost_report_id
    join public.reports found_report on found_report.id = m.found_report_id
    where m.id = _match_id
      and (
        lost_report.user_id = (select auth.uid())
        or found_report.user_id = (select auth.uid())
      )
  );
$$;

revoke all on function public.is_match_participant(uuid) from public, anon;
grant execute on function public.is_match_participant(uuid) to authenticated;

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.reports enable row level security;
alter table public.matches enable row level security;
alter table public.messages enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()));

-- Pemilik mengelola laporannya sendiri. Orang lain TIDAK bisa membaca tabel ini langsung,
-- mereka hanya melihat hasil fungsi find_similar_reports (tanpa ciri rahasia).
drop policy if exists "Users manage own reports" on public.reports;
create policy "Users manage own reports"
  on public.reports for all
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Tabel matches: policy baca dibuat di migration 003. Tidak ada policy insert/update untuk
-- pengguna biasa; pembuatan lewat Edge Function (service_role), perubahan status lewat fungsi RPC.

drop policy if exists "Participants can read messages" on public.messages;
create policy "Participants can read messages"
  on public.messages for select
  to authenticated
  using (public.is_match_participant(match_id));

drop policy if exists "Participants can send messages" on public.messages;
create policy "Participants can send messages"
  on public.messages for insert
  to authenticated
  with check (sender_id = (select auth.uid()) and public.is_match_participant(match_id));
