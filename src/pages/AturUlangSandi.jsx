import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck, Eye, EyeOff } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useLaporan } from "../context/laporanContext";

const inputClass =
  "w-full rounded-[14px] border border-line bg-white px-4 py-3.5 text-base outline-none transition focus:border-brand focus:ring-2 focus:ring-brand-soft";

export default function AturUlangSandi() {
  const navigate = useNavigate();
  const { user, authLoading } = useLaporan();
  const [password, setPassword] = useState("");
  const [konfirmasi, setKonfirmasi] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) return setError("Kata sandi minimal 6 karakter.");
    if (password !== konfirmasi) return setError("Konfirmasi kata sandi tidak sama.");

    setError("");
    setIsSubmitting(true);

    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError(updateError.message);
      setIsSubmitting(false);
      return;
    }

    setInfo("Kata sandi berhasil diganti. Mengalihkan...");
    setTimeout(() => navigate("/beranda", { replace: true }), 1200);
  };

  if (authLoading) {
    return <main className="p-8 text-center text-muted">Memeriksa tautan...</main>;
  }

  // Tautan dari email otomatis membuat sesi. Tanpa sesi berarti tautan salah atau kedaluwarsa.
  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-[420px] rounded-2xl border border-line bg-white p-6 text-center">
          <h1 className="text-2xl font-extrabold tracking-tight">Tautan tidak berlaku</h1>
          <p className="mb-6 mt-2 text-muted">Tautan sudah kedaluwarsa atau sudah dipakai. Minta tautan baru.</p>
          <Link to="/lupa-sandi" className="inline-block rounded-xl bg-brand px-6 py-3 font-bold text-white hover:opacity-90">
            Minta tautan baru
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-[420px]">
        <div className="mb-8 flex items-center gap-2.5 text-[28px] font-bold text-brand">
          <ShieldCheck size={30} fill="currentColor" />
          SafeFind
        </div>

        <div className="rounded-2xl border border-line bg-white p-6">
          <h1 className="text-2xl font-extrabold tracking-tight">Buat kata sandi baru</h1>
          <p className="mb-6 mt-1 text-muted">Pilih kata sandi baru untuk akunmu.</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label htmlFor="password" className="text-[15px] font-semibold">Kata sandi baru</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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

            <div className="flex flex-col gap-2">
              <label htmlFor="konfirmasi" className="text-[15px] font-semibold">Ulangi kata sandi</label>
              <input
                id="konfirmasi"
                type={showPass ? "text" : "password"}
                value={konfirmasi}
                onChange={(e) => setKonfirmasi(e.target.value)}
                className={inputClass}
              />
            </div>

            {error && <p className="rounded-[14px] bg-[#fbdcdc] px-4 py-3 text-sm text-[#a32a2a]">{error}</p>}
            {info && <p className="rounded-[14px] bg-brand-soft px-4 py-3 text-sm text-brand">{info}</p>}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 rounded-xl bg-brand py-3.5 text-base font-bold text-white hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
            >
              {isSubmitting ? "Menyimpan..." : "Simpan kata sandi"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
