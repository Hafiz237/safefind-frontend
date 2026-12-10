import { Link } from "react-router-dom";
import { ShieldCheck, Search, PackageCheck, LogOut } from "lucide-react";
import { useLaporan } from "../context/laporanContext";

const tone = {
  green: "bg-brand-soft text-brand",
  amber: "bg-[#fdebd3] text-[#7a4a05]",
};

const jenisLabel = { hilang: "Kehilangan", temuan: "Temuan" };
const jenisTone = {
  hilang: "bg-[#e4ebf7] text-[#1f3a6e]",
  temuan: "bg-brand-soft text-brand",
};

export default function Beranda() {
  const { laporan } = useLaporan();

  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex h-[72px] max-w-3xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5 text-[22px] font-bold text-brand">
            <ShieldCheck size={24} fill="currentColor" />
            SafeFind
          </div>
          <Link to="/" className="flex items-center gap-2 text-sm font-semibold text-muted hover:text-brand">
            <LogOut size={16} /> Keluar
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-4xl font-extrabold tracking-tight">Halo, ada yang bisa dibantu?</h1>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <Link
            to="/lapor?jenis=hilang"
            className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-6 transition hover:border-brand"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e4ebf7] text-[#1f3a6e]">
              <Search size={20} />
            </span>
            <span className="text-xl font-bold">Saya kehilangan barang</span>
            <span className="text-sm text-muted">Laporkan barang yang hilang.</span>
          </Link>

          <Link
            to="/lapor?jenis=temuan"
            className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-6 transition hover:border-brand"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <PackageCheck size={20} />
            </span>
            <span className="text-xl font-bold">Saya menemukan barang</span>
            <span className="text-sm text-muted">Laporkan barang yang kamu temukan.</span>
          </Link>
        </div>

        <h2 className="mb-4 mt-12 text-2xl font-extrabold tracking-tight">Laporan saya</h2>

        {laporan.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-muted">
            Belum ada laporan. Mulai dengan memilih salah satu kartu di atas.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {laporan.map((l) => (
              <div key={l.id} className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className={`rounded-full px-3 py-1 text-[13px] font-semibold ${jenisTone[l.jenis]}`}>
                    {jenisLabel[l.jenis]}
                  </span>
                  <span className={`rounded-full px-3 py-1 text-[13px] font-semibold ${tone[l.tone]}`}>
                    {l.status}
                  </span>
                </div>
                <h3 className="text-lg font-bold">{l.nama}</h3>
                <p className="text-sm text-muted">{l.info}</p>
                    {l.tone === "green" && (
                <Link
                to="/obrolan"
                className="mt-1 self-start rounded-[10px] bg-brand px-4 py-2 text-sm font-bold text-white hover:opacity-90"
                >
                    Buka Obrolan
                </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}