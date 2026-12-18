import { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import { supabase } from "../lib/supabase";

const inputClass =
  "w-full rounded-[14px] border border-line bg-white px-4 py-3.5 text-base outline-none transition focus:border-brand focus:ring-2 focus:ring-brand-soft";

export default function LupaSandi() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.includes("@")) return setError("Email tidak valid.");

    setError("");
    setInfo("");
    setIsSubmitting(true);

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/atur-ulang-sandi`,
    });

    if (resetError) {
      setError(resetError.message);
    } else {
      // Pesan sengaja sama untuk email terdaftar maupun tidak.
      setInfo("Jika email terdaftar, tautan untuk mengatur ulang kata sandi sudah dikirim. Periksa kotak masuk dan folder spam.");
    }
    setIsSubmitting(false);
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-[420px]">
        <Link to="/masuk" className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-brand">
          <ArrowLeft size={16} /> Kembali ke halaman masuk
        </Link>

        <div className="mb-8 flex items-center gap-2.5 text-[28px] font-bold text-brand">
          <ShieldCheck size={30} fill="currentColor" />
          SafeFind
        </div>

        <div className="rounded-2xl border border-line bg-white p-6">
          <h1 className="text-2xl font-extrabold tracking-tight">Lupa kata sandi</h1>
          <p className="mb-6 mt-1 text-muted">Masukkan email akunmu. Kami kirim tautan untuk membuat kata sandi baru.</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-[15px] font-semibold">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@gmail.com"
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
              {isSubmitting ? "Mengirim..." : "Kirim tautan"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
