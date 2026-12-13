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

const outBtn = "flex-1 sm:flex-none rounded-full border-[1.5px] px-3.5 py-2 text-xs sm:px-4 sm:text-sm font-bold transition text-center";

function Inisial({ nama }) {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand sm:h-11 sm:w-11 sm:text-base">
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
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:h-[72px] sm:px-6">
          <div className="flex items-center gap-2 text-lg font-bold text-brand sm:gap-2.5 sm:text-[22px]">
            <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6" fill="currentColor" />
            SafeFind
            <span className="ml-1 rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold sm:ml-2 sm:px-3 sm:py-1 sm:text-xs">
              Admin
            </span>
          </div>
          <Link
            to="/"
            className="flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-brand sm:gap-2 sm:text-sm"
          >
            <LogOut className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Keluar
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">Panel admin</h1>
        <p className="mt-1.5 text-sm text-muted sm:mt-2 sm:text-base">
          Pantau laporan, verifikasi pengguna, dan tangani laporan yang ditandai.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-line bg-white p-4 sm:p-5">
              <p className="text-2xl font-extrabold text-brand sm:text-4xl">{s.angka}</p>
              <p className="mt-1 text-xs text-muted sm:text-sm">{s.label}</p>
            </div>
          ))}
        </div>

        <h2 className="mb-3 mt-10 text-xl font-extrabold tracking-tight sm:mb-4 sm:mt-12 sm:text-2xl">
          Laporan ditandai
        </h2>
        {flagged.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line bg-white p-6 text-center text-sm text-muted sm:p-8 sm:text-base">
            Tidak ada laporan yang perlu ditangani.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {flagged.map((f) => (
              <div
                key={f.id}
                className="flex flex-col gap-3.5 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-5"
              >
                <div className="flex items-start gap-3 sm:items-center sm:gap-4">
                  <Inisial nama={f.nama} />
                  <div className="min-w-0 flex-1 flex-col items-start gap-1 sm:gap-1.5 flex">
                    <h3 className="text-base font-bold sm:text-lg">{f.nama}</h3>
                    <p className="text-xs text-muted sm:text-sm">{f.info}</p>
                    <span className="mt-0.5 rounded-full bg-[#fbdcdc] px-2.5 py-0.5 text-xs font-semibold text-[#a32a2a] sm:mt-0 sm:px-3 sm:py-1 sm:text-[13px]">
                      {f.alasan}
                    </span>
                  </div>
                </div>
                <div className="flex w-full gap-2 sm:w-auto sm:shrink-0 sm:gap-2.5">
                  <button className={`${outBtn} border-brand bg-brand text-white hover:opacity-90`}>
                    Tinjau
                  </button>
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

        <h2 className="mb-3 mt-10 text-xl font-extrabold tracking-tight sm:mb-4 sm:mt-12 sm:text-2xl">
          Pengguna menunggu verifikasi
        </h2>
        {pengguna.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line bg-white p-6 text-center text-sm text-muted sm:p-8 sm:text-base">
            Semua pengguna sudah diverifikasi.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {pengguna.map((u) => (
              <div
                key={u.id}
                className="flex flex-col gap-3.5 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-5"
              >
                <div className="flex items-start gap-3 sm:items-center sm:gap-4">
                  <Inisial nama={u.nama} />
                  <div className="min-w-0 flex-1 flex-col items-start gap-1 sm:gap-1.5 flex">
                    <h3 className="text-base font-bold sm:text-lg">{u.nama}</h3>
                    <p className="break-all text-xs text-muted sm:text-sm">{u.email}</p>
                    <span className="mt-0.5 rounded-full bg-[#fdebd3] px-2.5 py-0.5 text-xs font-semibold text-[#7a4a05] sm:mt-0 sm:px-3 sm:py-1 sm:text-[13px]">
                      Menunggu verifikasi email kampus
                    </span>
                  </div>
                </div>
                <div className="flex w-full gap-2 sm:w-auto sm:shrink-0 sm:gap-2.5">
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