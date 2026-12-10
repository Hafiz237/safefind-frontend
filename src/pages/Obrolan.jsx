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
    <main className="mx-auto max-w-5xl px-6 py-8">
      <Link to="/beranda" className="mb-5 inline-flex items-center gap-2 text-sm text-muted hover:text-brand">
        <ArrowLeft size={16} /> Kembali
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        {/* Area obrolan */}
        <section className="flex h-[600px] flex-col overflow-hidden rounded-2xl border border-line bg-white">
          <div className="flex items-center gap-4 border-b border-line px-6 py-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-soft font-bold text-brand">
              P
            </div>
            <div>
              <p className="text-lg font-bold">Pihak Penemu</p>
              <p className="text-sm text-muted">Identitas pribadi tidak ditampilkan</p>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto bg-surface p-5">
            <span className="self-center rounded-full bg-brand-soft px-4 py-1.5 text-[13px] font-semibold text-brand">
              Kecocokan tervalidasi. Obrolan hanya terbuka untuk Anda dan pihak yang cocok
            </span>

            {pesan.map((p) => (
              <div
                key={p.id}
                className={`flex max-w-[78%] flex-col gap-1.5 rounded-[18px] border px-[18px] py-3.5 ${
                  p.dari === "saya"
                    ? "self-end border-brand bg-brand text-white"
                    : "self-start border-line bg-white"
                }`}
              >
                <p className="leading-relaxed">{p.teks}</p>
                <span className={`text-xs ${p.dari === "saya" ? "text-[#cfe5df]" : "text-muted"}`}>{p.jam}</span>
              </div>
            ))}

            {selesai && (
              <span className="flex items-center gap-2 self-center rounded-full bg-brand-soft px-4 py-1.5 text-[13px] font-semibold text-brand">
                <CheckCircle2 size={14} /> Serah terima selesai. Obrolan ditutup.
              </span>
            )}
            <div ref={bawah} />
          </div>

          <form onSubmit={kirim} className="flex gap-3 border-t border-line bg-white p-4">
            <input
              value={teks}
              onChange={(e) => setTeks(e.target.value)}
              disabled={selesai}
              placeholder={selesai ? "Obrolan sudah ditutup" : "Tulis pesan"}
              className="flex-1 rounded-[14px] border border-line px-4 py-3 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand-soft disabled:bg-surface"
            />
            <button
              type="submit"
              disabled={selesai}
              className="flex items-center gap-2 rounded-xl bg-brand px-6 font-bold text-white hover:opacity-90 disabled:opacity-40"
            >
              <Send size={16} /> Kirim
            </button>
          </form>
        </section>

        {/* Panel detail */}
        <aside className="flex h-fit flex-col gap-4 rounded-2xl border border-line bg-white p-6">
          <div className="flex items-center gap-2 text-xl font-bold text-brand">
            <ShieldCheck size={20} fill="currentColor" /> Detail laporan
          </div>

          <dl className="flex flex-col gap-2.5">
            {[
              ["Barang", "Dompet hitam"],
              ["Lokasi", "Gedung Fakultas"],
              ["Waktu", "Hari ini"],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-6">
                <dt className="w-16 text-muted">{k}</dt>
                <dd className="font-bold">{v}</dd>
              </div>
            ))}
          </dl>

          <p className="rounded-[14px] bg-[#fcf0dc] px-4 py-3.5 text-[15px] leading-relaxed text-[#6b4208]">
            Pilih titik temu di tempat ramai. Nomor telepon tidak perlu dibagikan sampai serah terima selesai.
          </p>

          {selesai ? (
            <p className="rounded-xl bg-brand-soft py-3.5 text-center font-bold text-brand">Serah terima selesai</p>
          ) : konfirmasi ? (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted">Yakin barang sudah diserahterimakan? Obrolan akan ditutup.</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelesai(true)}
                  className="flex-1 rounded-xl bg-brand py-3 text-sm font-bold text-white hover:opacity-90"
                >
                  Ya, selesai
                </button>
                <button
                  onClick={() => setKonfirmasi(false)}
                  className="flex-1 rounded-xl border-[1.5px] border-brand py-3 text-sm font-bold text-brand hover:bg-brand-soft"
                >
                  Batal
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setKonfirmasi(true)}
              className="rounded-xl bg-brand py-3.5 font-bold text-white hover:opacity-90"
            >
              Tandai Serah Terima Selesai
            </button>
          )}
        </aside>
      </div>
    </main>
  );
}