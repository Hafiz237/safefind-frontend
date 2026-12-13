import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck, Send, CheckCircle2 } from "lucide-react";

const awal = [
  { id: 1, dari: "lawan", teks: "Halo, saya menemukan dompet hitam di Gedung Fakultas. Ciri-cirinya sesuai dengan laporan Anda.", jam: "09.52" },
  { id: 2, dari: "saya", teks: "Terima kasih banyak! Kapan dan di mana kita bisa bertemu?", jam: "09.54" },
  { id: 3, dari: "lawan", teks: "Bagaimana jika di lobi gedung pukul 13.00? Tempat ramai dan ada petugas keamanan.", jam: "09.56" },
];

const jamSekarang = () =>
  new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }).replace(":", ".");

export default function Obrolan() {
  const [pesan, setPesan] = useState(awal);
  const [teks, setTeks] = useState("");
  const [selesai, setSelesai] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState(false);
  const bawah = useRef(null);

  useEffect(() => {
    bawah.current?.scrollIntoView({ behavior: "smooth" });
  }, [pesan]);

  const kirim = (e) => {
    e.preventDefault();
    if (!teks.trim() || selesai) return;
    setPesan([...pesan, { id: Date.now(), dari: "saya", teks: teks.trim(), jam: jamSekarang() }]);
    setTeks("");
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <Link
        to="/beranda"
        className="mb-4 inline-flex items-center gap-1.5 text-xs text-muted hover:text-brand sm:mb-5 sm:gap-2 sm:text-sm"
      >
        <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Kembali
      </Link>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-[1fr_300px]">
        <section className="flex h-[72dvh] min-h-[440px] max-h-[600px] flex-col overflow-hidden rounded-2xl border border-line bg-white sm:h-[600px]">
          <div className="flex items-center gap-3 border-b border-line px-4 py-3 sm:gap-4 sm:px-6 sm:py-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand sm:h-11 sm:w-11 sm:text-base">
              P
            </div>
            <div className="min-w-0">
              <p className="truncate text-base font-bold sm:text-lg">Pihak Penemu</p>
              <p className="truncate text-xs text-muted sm:text-sm">Identitas pribadi tidak ditampilkan</p>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-3 overflow-y-auto bg-surface p-3.5 sm:gap-3.5 sm:p-5">
            <span className="self-center rounded-2xl bg-brand-soft px-3.5 py-1.5 text-center text-xs font-semibold text-brand sm:rounded-full sm:px-4 sm:text-[13px]">
              Kecocokan tervalidasi. Obrolan hanya terbuka untuk Anda dan pihak yang cocok
            </span>

            {pesan.map((p) => (
              <div
                key={p.id}
                className={`flex max-w-[85%] flex-col gap-1 rounded-2xl border px-3.5 py-2.5 sm:max-w-[78%] sm:gap-1.5 sm:rounded-[18px] sm:px-[18px] sm:py-3.5 ${
                  p.dari === "saya"
                    ? "self-end border-brand bg-brand text-white"
                    : "self-start border-line bg-white"
                }`}
              >
                <p className="text-sm leading-relaxed sm:text-base">{p.teks}</p>
                <span className={`text-[11px] sm:text-xs ${p.dari === "saya" ? "text-[#cfe5df]" : "text-muted"}`}>
                  {p.jam}
                </span>
              </div>
            ))}

            {selesai && (
              <span className="flex items-center gap-1.5 self-center rounded-full bg-brand-soft px-3.5 py-1.5 text-center text-xs font-semibold text-brand sm:gap-2 sm:px-4 sm:text-[13px]">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> Serah terima selesai. Obrolan ditutup.
              </span>
            )}
            <div ref={bawah} />
          </div>

          <form onSubmit={kirim} className="flex gap-2 border-t border-line bg-white p-3 sm:gap-3 sm:p-4">
            <input
              value={teks}
              onChange={(e) => setTeks(e.target.value)}
              disabled={selesai}
              placeholder={selesai ? "Obrolan sudah ditutup" : "Tulis pesan"}
              className="min-w-0 flex-1 rounded-xl border border-line px-3.5 py-2.5 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand-soft disabled:bg-surface sm:rounded-[14px] sm:px-4 sm:py-3 sm:text-base"
            />
            <button
              type="submit"
              disabled={selesai}
              aria-label="Kirim pesan"
              className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-40 sm:px-6 sm:py-3 sm:text-base"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Kirim</span>
            </button>
          </form>
        </section>

        <aside className="flex h-fit flex-col gap-3.5 rounded-2xl border border-line bg-white p-4 sm:gap-4 sm:p-6">
          <div className="flex items-center gap-2 text-lg font-bold text-brand sm:text-xl">
            <ShieldCheck className="h-5 w-5 shrink-0" fill="currentColor" /> Detail laporan
          </div>

          <dl className="flex flex-col gap-2 text-sm sm:gap-2.5 sm:text-base">
            {[
              ["Barang", "Dompet hitam"],
              ["Lokasi", "Gedung Fakultas"],
              ["Waktu", "Hari ini"],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-4 sm:gap-6">
                <dt className="w-16 shrink-0 text-muted">{k}</dt>
                <dd className="font-bold">{v}</dd>
              </div>
            ))}
          </dl>

          <p className="rounded-xl bg-[#fcf0dc] px-3.5 py-3 text-xs leading-relaxed text-[#6b4208] sm:rounded-[14px] sm:px-4 sm:py-3.5 sm:text-[15px]">
            Pilih titik temu di tempat ramai. Nomor telepon tidak perlu dibagikan sampai serah terima selesai.
          </p>

          {selesai ? (
            <p className="rounded-xl bg-brand-soft py-3 text-center text-sm font-bold text-brand sm:py-3.5 sm:text-base">
              Serah terima selesai
            </p>
          ) : konfirmasi ? (
            <div className="flex flex-col gap-2.5 sm:gap-3">
              <p className="text-xs text-muted sm:text-sm">
                Yakin barang sudah diserahterimakan? Obrolan akan ditutup.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelesai(true)}
                  className="flex-1 rounded-xl bg-brand py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90 sm:py-3 sm:text-sm"
                >
                  Ya, selesai
                </button>
                <button
                  onClick={() => setKonfirmasi(false)}
                  className="flex-1 rounded-xl border-[1.5px] border-brand py-2.5 text-xs font-bold text-brand hover:bg-brand-soft sm:py-3 sm:text-sm"
                >
                  Batal
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setKonfirmasi(true)}
              className="rounded-xl bg-brand py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 sm:py-3.5 sm:text-base"
            >
              Tandai Serah Terima Selesai
            </button>
          )}
        </aside>
      </div>
    </main>
  );
}