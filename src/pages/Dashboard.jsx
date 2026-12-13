import { Link } from "react-router-dom";
import { ShieldCheck, Lock } from "lucide-react";

export default function Dashboard() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-12 text-center sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-2 text-2xl font-bold text-brand sm:mb-10 sm:gap-2.5 sm:text-[28px]">
        <ShieldCheck className="h-6 w-6 sm:h-[30px] sm:w-[30px]" fill="currentColor" />
        SafeFind
      </div>

      <h1 className="max-w-[760px] text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl sm:leading-[1.08] lg:text-7xl lg:leading-[1.05]">
        Barang hilang kembali ke pemilik yang tepat.
      </h1>

      <p className="mt-4 max-w-[540px] text-base leading-relaxed text-muted sm:mt-6 sm:text-lg">
        Penemu dan pemilik dipertemukan lewat pencocokan tertutup. Obrolan baru terbuka setelah ciri-cirinya cocok.
      </p>
      <div className="mt-8 flex w-full max-w-xs flex-col justify-center gap-3 sm:mt-10 sm:max-w-none sm:flex-row sm:gap-4">
        <Link
          to="/daftar"
          className="w-full rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 sm:w-auto sm:px-8 sm:py-3.5 sm:text-base"
        >
          Buat Akun
        </Link>
        <Link
          to="/masuk"
          className="w-full rounded-xl border-[1.5px] border-brand px-6 py-3 text-sm font-bold text-brand transition-colors hover:bg-brand-soft sm:w-auto sm:px-8 sm:py-3.5 sm:text-base"
        >
          Masuk
        </Link>
      </div>

      <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted sm:mt-8 sm:gap-2 sm:text-sm">
        <Lock className="h-3.5 w-3.5 shrink-0" />
        <span>Ciri rahasia disembunyikan, tanpa nomor telepon publik</span>
      </p>
    </main>
  );
}