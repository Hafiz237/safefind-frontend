import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="mb-8 flex items-center gap-2.5 text-[28px] font-bold text-brand">
        <ShieldCheck size={30} fill="currentColor" />
        SafeFind
      </div>
      <p className="text-7xl font-extrabold text-brand">404</p>
      <h1 className="mt-4 text-2xl font-extrabold tracking-tight">Halaman tidak ditemukan</h1>
      <p className="mt-2 max-w-sm text-muted">Alamat yang kamu buka tidak ada atau sudah dipindahkan.</p>
      <Link to="/" className="mt-8 rounded-xl bg-brand px-8 py-3.5 font-bold text-white hover:opacity-90">
        Kembali ke beranda
      </Link>
    </main>
  );
}
