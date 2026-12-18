# SafeFind

Aplikasi pencocokan barang hilang dan barang temuan untuk lingkungan kampus. Pemilik dan penemu
dipertemukan lewat pencocokan tertutup (Blind Matching). Ciri rahasia tidak pernah ditampilkan ke
publik, dan obrolan privat baru terbuka setelah pihak lain memeriksa bukti dan menyetujuinya.

**Situs:** https://safefind-phi.vercel.app/

## Teknologi

- Frontend: React 19, Vite, Tailwind CSS 4, React Router, lucide-react
- Backend: Supabase (Auth, Postgres + RLS, Realtime, Edge Functions)
- Hosting: Vercel

## Fitur

- Daftar, masuk, dan lupa kata sandi
- Buat laporan kehilangan atau temuan, tutup atau hapus laporan sendiri
- Cari laporan yang mirip (hanya data publik, ciri rahasia disembunyikan)
- Ajukan obrolan dengan bukti kepemilikan, pihak lain menyetujui atau menolak
- Obrolan privat realtime dan penandaan serah terima selesai
- Panel admin untuk mengelola laporan

## Menjalankan di komputer sendiri

1. Pasang Node.js 20 atau lebih baru.
2. Clone repo lalu pasang dependensi:
   ```sh
   git clone <url-repo>
   cd safefind-frontend
   npm install
   ```
3. Salin `.env.example` menjadi `.env`, lalu isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`
   dari Supabase (Project Settings, API).
4. Jalankan `npm run dev` lalu buka http://localhost:5173.

## Menyiapkan database Supabase

Buat project Supabase baru untuk pengembangan (jangan bereksperimen di project produksi). Di
SQL Editor, jalankan semua file di `supabase/migrations/` **berurutan berdasarkan nama file**:

| Urutan | File | Isi |
|---|---|---|
| 1 | `202612130000_initial_schema.sql` | Tabel, trigger profil, RLS dasar |
| 2 | `202612130001_match_participant_approved_only.sql` | Akses chat hanya setelah disetujui |
| 3 | `202612130002_find_similar_reports.sql` | Pencarian laporan mirip |
| 4 | `202612130003_private_chat.sql` | Permintaan, persetujuan, dan chat privat |
| 5 | `202612130004_table_grants.sql` | Hak akses tabel |
| 6 | `202612130005_admin_reports.sql` | Kebijakan admin |
| 7 | `202612130006_match_proof.sql` | Bukti kepemilikan dan tutup laporan |

Lalu di dashboard Supabase, menu Authentication, URL Configuration:

- Site URL: `http://localhost:5173` (atau alamat Vercel untuk produksi)
- Redirect URLs: `http://localhost:5173/atur-ulang-sandi` dan
  `https://safefind-phi.vercel.app/atur-ulang-sandi`

### Edge Function

```sh
npm install -g supabase        # atau: npx supabase ...
supabase login
rm -rf supabase/.temp          # hapus tautan lama supaya tidak mengarah ke project orang lain
supabase link --project-ref <ref-project-dev-kamu>
supabase functions deploy create-match
```

### Akun admin

Daftar dulu lewat aplikasi, lalu jalankan di SQL Editor (ganti emailnya):

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', 'admin')
where lower(email) = lower('email-admin@contoh.com');
```

Keluar lalu masuk lagi agar peran admin ikut di token.

## Deploy ke Vercel

Isi Environment Variables `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` di pengaturan project
Vercel, lalu deploy ulang. File `vercel.json` sudah mengatur rewrite untuk React Router.

## Struktur folder

```
src/pages/        halaman (Dashboard, Masuk, LupaSandi, AturUlangSandi, Beranda, Lapor, Obrolan, Admin)
src/context/      state auth dan laporan
src/components/   penjaga rute (AuthRequired, AdminRequired)
supabase/         migration SQL dan Edge Function create-match
```

## Alur kerja tim (Git)

```sh
git checkout -b fitur/nama-fitur
git add .
git commit -m "feat: deskripsi singkat"
git push origin fitur/nama-fitur
```

Lalu buka Pull Request di GitHub. Jangan pernah commit `.env` atau kunci `service_role`.
