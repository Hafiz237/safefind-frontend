import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck, Eye, EyeOff, ArrowLeft } from "lucide-react";

const inputClass =
  "w-full rounded-xl sm:rounded-[14px] border border-line bg-white px-3.5 py-3 text-sm sm:px-4 sm:py-3.5 sm:text-base outline-none transition focus:border-brand focus:ring-2 focus:ring-brand-soft";

export default function Masuk({ mode }) {
  const isDaftar = mode === "daftar";
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ nama: "", email: "", password: "" });
  const [error, setError] = useState("");

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isDaftar && !form.nama.trim()) return setError("Nama lengkap wajib diisi.");
    if (!form.email.includes("@")) return setError("Email tidak valid.");
    if (form.password.length < 6) return setError("Kata sandi minimal 6 karakter.");
    setError("");
    const emailAdmin = "admin@safefind.com";
    navigate(!isDaftar && form.email.trim().toLowerCase() === emailAdmin ? "/admin" : "/beranda");
  };

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
      <div className="w-full max-w-[420px]">
        <Link
          to="/"
          className="mb-4 inline-flex items-center gap-1.5 text-xs text-muted hover:text-brand sm:mb-6 sm:gap-2 sm:text-sm"
        >
          <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Kembali
        </Link>

        <div className="mb-6 flex items-center gap-2 text-2xl font-bold text-brand sm:mb-8 sm:gap-2.5 sm:text-[28px]">
          <ShieldCheck className="h-6 w-6 sm:h-[30px] sm:w-[30px]" fill="currentColor" />
          SafeFind
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
            {isDaftar ? "Buat akun" : "Masuk ke akun"}
          </h1>
          <p className="mb-5 mt-1 text-sm text-muted sm:mb-6 sm:text-base">
            {isDaftar ? "Daftar untuk mulai membuat laporan." : "Selamat datang kembali."}
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 sm:gap-4">
            {isDaftar && (
              <div className="flex flex-col gap-1.5 sm:gap-2">
                <label className="text-sm font-semibold sm:text-[15px]">Nama lengkap</label>
                <input
                  type="text"
                  value={form.nama}
                  onChange={update("nama")}
                  placeholder="Nama kamu"
                  className={inputClass}
                />
              </div>
            )}

            <div className="flex flex-col gap-1.5 sm:gap-2">
              <label className="text-sm font-semibold sm:text-[15px]">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={update("email")}
                placeholder="nama@gmail.com"
                className={inputClass}
              />
              {isDaftar && <p className="text-xs text-muted sm:text-sm">Gunakan email untuk verifikasi.</p>}
            </div>

            <div className="flex flex-col gap-1.5 sm:gap-2">
              <label className="text-sm font-semibold sm:text-[15px]">Kata sandi</label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={form.password}
                  onChange={update("password")}
                  placeholder="Minimal 6 karakter"
                  className={`${inputClass} pr-11 sm:pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted sm:right-4"
                  aria-label="Tampilkan kata sandi"
                >
                  {showPass ? <EyeOff className="h-4 w-4 sm:h-[18px] sm:w-[18px]" /> : <Eye className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-xl bg-[#fbdcdc] px-3.5 py-2.5 text-xs text-[#a32a2a] sm:rounded-[14px] sm:px-4 sm:py-3 sm:text-sm">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="mt-1.5 rounded-xl bg-brand py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 sm:mt-2 sm:py-3.5 sm:text-base"
            >
              {isDaftar ? "Buat Akun" : "Masuk"}
            </button>
          </form>
        </div>

        <p className="mt-5 text-center text-xs text-muted sm:mt-6 sm:text-sm">
          {isDaftar ? "Sudah punya akun? " : "Belum punya akun? "}
          <Link to={isDaftar ? "/masuk" : "/daftar"} className="font-bold text-brand hover:underline">
            {isDaftar ? "Masuk" : "Daftar"}
          </Link>
        </p>
      </div>
    </main>
  );
}