import { Link } from "react-router-dom";
import { ShieldCheck, Lock } from "lucide-react";

export default function Dashboard() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="mb-10 flex items-center gap-2.5 text-[28px] font-bold text-brand">
        <ShieldCheck size={30} fill="currentColor" />
        SafeFind
      </div>

      <h1 className="max-w-[760px] text-5xl font-extrabold leading-[1.05] tracking-tight lg:text-7xl">
        Barang hilang kembali ke pemilik yang tepat.
      </h1>

      <p className="mt-6 max-w-[540px] text-lg leading-relaxed text-muted">
        Penemu dan pemilik dipertemukan lewat pencocokan tertutup. Obrolan baru terbuka setelah ciri-cirinya cocok.
      </p>

      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Link
          to="/daftar"
          className="rounded-xl bg-brand px-8 py-3.5 text-base font-bold text-white hover:opacity-90"
        >
          Buat Akun
        </Link>
        <Link
          to="/masuk"
          className="rounded-xl border-[1.5px] border-brand px-8 py-3.5 text-base font-bold text-brand hover:bg-brand-soft"
        >
          Masuk
        </Link>
      </div>

      <p className="mt-8 flex items-center gap-2 text-sm text-muted">
        <Lock size={14} /> Ciri rahasia disembunyikan, tanpa nomor telepon publik
      </p>
    </main>
  );
}