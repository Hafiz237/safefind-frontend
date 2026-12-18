import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { supabase } from "../lib/supabase";

const inputClass =
  "w-full rounded-[14px] border border-line bg-white px-4 py-3.5 text-base outline-none transition focus:border-brand focus:ring-2 focus:ring-brand-soft";

export default function Masuk({ mode }) {
  const isDaftar = mode === "daftar";
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ nama: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const update = (key) => (e) => setForm((current) => ({ ...current, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isDaftar && !form.nama.trim()) return setError("Nama lengkap wajib diisi.");
    if (!form.email.includes("@")) return setError("Email tidak valid.");
    if (form.password.length < 6) return setError("Kata sandi minimal 6 karakter.");

    setError("");
    setInfo("");
    setIsSubmitting(true);

    let tujuan = "/beranda";
    try {
      if (isDaftar) {
        const { data, error: authError } = await supabase.auth.signUp({
          email: form.email.trim(),
          password: form.password,
          options: { data: { full_name: form.nama.trim() } },
        });

        if (authError) throw authError;
        if (!data.session) {
          setInfo("Akun berhasil dibuat. Periksa email untuk menyelesaikan verifikasi sebelum masuk.");
          return;
        }
      } else {
        const { data, error: authError } = await supabase.auth.signInWithPassword({
          email: form.email.trim(),
          password: form.password,
        });

        if (authError) throw authError;
        if (data.user?.app_metadata?.role === "admin") tujuan = "/admin";
      }

      navigate(tujuan, { replace: true });
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "Terjadi kesalahan saat autentikasi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-[420px]">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-brand">
          <ArrowLeft size={16} /> Kembali
        </Link>

        <div className="mb-8 flex items-center gap-2.5 text-[28px] font-bold text-brand">
          <ShieldCheck size={30} fill="currentColor" />
          SafeFind
        </div>

        <div className="rounded-2xl border border-line bg-white p-6">
          <h1 className="text-2xl font-extrabold tracking-tight">
            {isDaftar ? "Buat akun" : "Masuk ke akun"}
          </h1>
          <p className="mb-6 mt-1 text-muted">
            {isDaftar ? "Daftar untuk mulai membuat laporan." : "Selamat datang kembali."}
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {isDaftar && (
              <div className="flex flex-col gap-2">
                <label className="text-[15px] font-semibold">Nama lengkap</label>
                <input
                  type="text"
                  value={form.nama}
                  onChange={update("nama")}
                  placeholder="Nama kamu"
                  className={inputClass}
                />
              </div>
            )}

            <div className="flex flex-col gap-2">
              <label className="text-[15px] font-semibold">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={update("email")}
                placeholder="nama@gmail.com"
                className={inputClass}
              />
              {isDaftar && <p className="text-sm text-muted">Gunakan email untuk verifikasi.</p>}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[15px] font-semibold">Kata sandi</label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={form.password}
                  onChange={update("password")}
                  placeholder="Minimal 6 karakter"
                  className={`${inputClass} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted"
                  aria-label="Tampilkan kata sandi"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {!isDaftar && (
              <Link to="/lupa-sandi" className="-mt-2 self-end text-sm font-semibold text-brand hover:underline">
                Lupa kata sandi?
              </Link>
            )}

            {error && (
              <p className="rounded-[14px] bg-[#fbdcdc] px-4 py-3 text-sm text-[#a32a2a]">{error}</p>
            )}
            {info && (
              <p className="rounded-[14px] bg-brand-soft px-4 py-3 text-sm text-brand">{info}</p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 rounded-xl bg-brand py-3.5 text-base font-bold text-white hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
            >
              {isSubmitting ? "Memproses..." : isDaftar ? "Buat Akun" : "Masuk"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          {isDaftar ? "Sudah punya akun? " : "Belum punya akun? "}
          <Link to={isDaftar ? "/masuk" : "/daftar"} className="font-bold text-brand hover:underline">
            {isDaftar ? "Masuk" : "Daftar"}
          </Link>
        </p>
      </div>
    </main>
  );
}
