import { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, LogOut } from "lucide-react";

const flaggedAwal = [
  { id: 1, nama: "Dompet hitam", info: "Gedung Fakultas · Hari ini", alasan: "Ada nomor telepon di kolom ciri", aksi: "hapus" },
  { id: 2, nama: "Ponsel", info: "Perpustakaan · Kemarin", alasan: "Dilaporkan sebagai klaim ganda", aksi: "hapus" },
  { id: 3, nama: "Kunci motor", info: "Area parkir · 2 hari lalu", alasan: "Belum diklaim lebih dari 14 hari", aksi: "pos" },
];

const penggunaAwal = [
  { id: 1, nama: "Rina Anggraini", email: "rina@mhs.kampus.ac.id" },
  { id: 2, nama: "Bagas Pratama", email: "bagas@mhs.kampus.ac.id" },
];

const outBtn = "rounded-full border-[1.5px] px-4 py-2 text-sm font-bold transition";

function Inisial({ nama }) {
  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-soft font-bold text-brand">
      {nama[0]}
    </div>
  );
}

export default function Admin() {
  const [flagged, setFlagged] = useState(flaggedAwal);
  const [pengguna, setPengguna] = useState(penggunaAwal);

  const hapusFlag = (id) => setFlagged(flagged.filter((f) => f.id !== id));
  const hapusUser = (id) => setPengguna(pengguna.filter((u) => u.id !== id));

  const stats = [
    { angka: 128, label: "Laporan aktif" },
    { angka: 34, label: "Cocok minggu ini" },
    { angka: pengguna.length, label: "Menunggu verifikasi" },
    { angka: flagged.length, label: "Laporan ditandai" },
  ];

  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex h-[72px] max-w-4xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5 text-[22px] font-bold text-brand">
            <ShieldCheck size={24} fill="currentColor" />
            SafeFind
            <span className="ml-2 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold">Admin</span>
          </div>
          <Link to="/" className="flex items-center gap-2 text-sm font-semibold text-muted hover:text-brand">
            <LogOut size={16} /> Keluar
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-12">
        <h1 className="text-4xl font-extrabold tracking-tight">Panel admin</h1>
        <p className="mt-2 text-muted">Pantau laporan, verifikasi pengguna, dan tangani laporan yang ditandai.</p>

        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-line bg-white p-5">
              <p className="text-4xl font-extrabold text-brand">{s.angka}</p>
              <p className="mt-1 text-sm text-muted">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Laporan ditandai */}
        <h2 className="mb-4 mt-12 text-2xl font-extrabold tracking-tight">Laporan ditandai</h2>
        {flagged.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-muted">
            Tidak ada laporan yang perlu ditangani.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {flagged.map((f) => (
              <div key={f.id} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <Inisial nama={f.nama} />
                  <div className="flex flex-col items-start gap-1.5">
                    <h3 className="text-lg font-bold">{f.nama}</h3>
                    <p className="text-sm text-muted">{f.info}</p>
                    <span className="rounded-full bg-[#fbdcdc] px-3 py-1 text-[13px] font-semibold text-[#a32a2a]">
                      {f.alasan}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2.5">
                  <button className={`${outBtn} border-brand bg-brand text-white hover:opacity-90`}>Tinjau</button>
                  {f.aksi === "hapus" ? (
                    <button
                      onClick={() => hapusFlag(f.id)}
                      className={`${outBtn} border-[#f0b9b9] text-[#a32a2a] hover:bg-[#fbdcdc]`}
                    >
                      Hapus
                    </button>
                  ) : (
                    <button
                      onClick={() => hapusFlag(f.id)}
                      className={`${outBtn} border-brand text-brand hover:bg-brand-soft`}
                    >
                      Serahkan ke pos
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Verifikasi pengguna */}
        <h2 className="mb-4 mt-12 text-2xl font-extrabold tracking-tight">Pengguna menunggu verifikasi</h2>
        {pengguna.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-muted">
            Semua pengguna sudah diverifikasi.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {pengguna.map((u) => (
              <div key={u.id} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <Inisial nama={u.nama} />
                  <div className="flex flex-col items-start gap-1.5">
                    <h3 className="text-lg font-bold">{u.nama}</h3>
                    <p className="text-sm text-muted">{u.email}</p>
                    <span className="rounded-full bg-[#fdebd3] px-3 py-1 text-[13px] font-semibold text-[#7a4a05]">
                      Menunggu verifikasi email kampus
                    </span>
                  </div>
                </div>
                <div className="flex gap-2.5">
                  <button
                    onClick={() => hapusUser(u.id)}
                    className={`${outBtn} border-brand bg-brand text-white hover:opacity-90`}
                  >
                    Setujui
                  </button>
                  <button
                    onClick={() => hapusUser(u.id)}
                    className={`${outBtn} border-[#f0b9b9] text-[#a32a2a] hover:bg-[#fbdcdc]`}
                  >
                    Tolak
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}