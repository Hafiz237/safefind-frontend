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
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:h-[72px] sm:px-6">
          <div className="flex items-center gap-2 text-lg font-bold text-brand sm:gap-2.5 sm:text-[22px]">
            <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6" fill="currentColor" />
            SafeFind
          </div>
          <Link
            to="/"
            className="flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-brand sm:gap-2 sm:text-sm"
          >
            <LogOut className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Keluar
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
          Halo, ada yang bisa dibantu?
        </h1>

        <div className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-2 sm:gap-4">
          <Link
            to="/lapor?jenis=hilang"
            className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-5 transition hover:border-brand sm:gap-3 sm:p-6"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e4ebf7] text-[#1f3a6e] sm:h-11 sm:w-11">
              <Search className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <span className="text-lg font-bold sm:text-xl">Saya kehilangan barang</span>
            <span className="text-xs text-muted sm:text-sm">Laporkan barang yang hilang.</span>
          </Link>

          <Link
            to="/lapor?jenis=temuan"
            className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-5 transition hover:border-brand sm:gap-3 sm:p-6"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand sm:h-11 sm:w-11">
              <PackageCheck className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <span className="text-lg font-bold sm:text-xl">Saya menemukan barang</span>
            <span className="text-xs text-muted sm:text-sm">Laporkan barang yang kamu temukan.</span>
          </Link>
        </div>

        <h2 className="mb-3 mt-10 text-xl font-extrabold tracking-tight sm:mb-4 sm:mt-12 sm:text-2xl">
          Laporan saya
        </h2>

        {laporan.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line bg-white p-6 text-center text-sm text-muted sm:p-8 sm:text-base">
            Belum ada laporan. Mulai dengan memilih salah satu kartu di atas.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {laporan.map((l) => (
              <div
                key={l.id}
                className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold sm:px-3 sm:py-1 sm:text-[13px] ${jenisTone[l.jenis]}`}
                  >
                    {jenisLabel[l.jenis]}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold sm:px-3 sm:py-1 sm:text-[13px] ${tone[l.tone]}`}
                  >
                    {l.status}
                  </span>
                </div>
                <h3 className="text-base font-bold sm:text-lg">{l.nama}</h3>
                <p className="text-xs text-muted sm:text-sm">{l.info}</p>
                {l.tone === "green" && (
                  <Link
                    to="/obrolan"
                    className="mt-1 w-full rounded-[10px] bg-brand px-4 py-2.5 text-center text-xs font-bold text-white hover:opacity-90 sm:w-auto sm:self-start sm:py-2 sm:text-sm"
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