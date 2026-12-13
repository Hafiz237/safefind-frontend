import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import { useLaporan } from "../context/laporanContext";

const inputClass =
  "w-full rounded-[14px] border border-line bg-white px-4 py-3.5 text-base outline-none transition focus:border-brand focus:ring-2 focus:ring-brand-soft";

const kategori = ["Dompet", "Ponsel", "Kunci", "Tas", "Kartu identitas", "Elektronik", "Lainnya"];
const waktu = ["Hari ini", "Kemarin", "2-3 hari lalu", "Seminggu terakhir"];

export default function Lapor() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { tambah } = useLaporan();
  const [jenis, setJenis] = useState(params.get("jenis") === "temuan" ? "temuan" : "hilang");
  const [form, setForm] = useState({
    kategori: kategori[0],
    nama: "",
    lokasi: "",
    waktu: waktu[0],
    ciri: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isHilang = jenis === "hilang";
  const update = (key) => (e) => setForm((current) => ({ ...current, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nama.trim()) return setError("Nama barang wajib diisi.");
    if (!form.lokasi.trim()) return setError("Lokasi wajib diisi.");
    if (form.ciri.trim().length < 10) return setError("Tulis ciri detail minimal 10 karakter.");
    if (/\d{8,}/.test(form.ciri.replace(/[\s-]/g, "")))
      return setError("Jangan menulis nomor telepon di kolom ciri.");
    setError("");
    setIsSubmitting(true);
    try {
      await tambah({ ...form, jenis });
      navigate("/beranda");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Laporan gagal disimpan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <Link to="/beranda" className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-brand">
        <ArrowLeft size={16} /> Kembali
      </Link>

      <div className="mb-8 flex items-center gap-2.5 text-[22px] font-bold text-brand">
        <ShieldCheck size={24} fill="currentColor" />
        SafeFind
      </div>

      <h1 className="text-4xl font-extrabold tracking-tight">Buat laporan</h1>
      <p className="mb-6 mt-2 text-muted">Pilih peran kamu. Sistem akan mencocokkan laporan secara tertutup.</p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-6">
        <div className="grid grid-cols-2 self-start rounded-[14px] bg-[#e6efec] p-1.5">
          {[
            { id: "hilang", label: "Saya kehilangan" },
            { id: "temuan", label: "Saya menemukan" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setJenis(t.id)}
              className={`rounded-[10px] px-5 py-2.5 text-[15px] font-bold transition ${
                jenis === t.id ? "bg-white text-brand shadow-sm" : "text-muted"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label className="text-[15px] font-semibold">Kategori barang</label>
            <select value={form.kategori} onChange={update("kategori")} className={inputClass}>
              {kategori.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[15px] font-semibold">Nama barang</label>
            <input
              value={form.nama}
              onChange={update("nama")}
              placeholder="Contoh: Dompet hitam"
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[15px] font-semibold">
              {isHilang ? "Perkiraan lokasi kehilangan" : "Lokasi ditemukan"}
            </label>
            <input
              value={form.lokasi}
              onChange={update("lokasi")}
              placeholder="Contoh: Gedung Fakultas"
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[15px] font-semibold">Waktu kejadian</label>
            <select value={form.waktu} onChange={update("waktu")} className={inputClass}>
              {waktu.map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[15px] font-semibold">Ciri rahasia barang</label>
          <textarea
            rows={4}
            value={form.ciri}
            onChange={update("ciri")}
            placeholder={
              isHilang
                ? "Tulis ciri yang hanya diketahui pemilik, misalnya isi dompet atau gantungan kunci khusus."
                : "Tulis ciri yang kamu lihat langsung pada barang, misalnya isi atau tanda khusus."
            }
            className={inputClass}
          />
          <p className="text-sm text-muted">Ciri ini tidak ditampilkan ke publik.</p>
        </div>

        <div className="rounded-[14px] bg-[#fcf0dc] px-4 py-3.5 text-[15px] leading-relaxed text-[#6b4208]">
          Jangan menulis nomor telepon atau data pribadi di kolom ciri. Gunakan obrolan di dalam aplikasi.
        </div>

        {error && <p className="rounded-[14px] bg-[#fbdcdc] px-4 py-3 text-sm text-[#a32a2a]">{error}</p>}

        <div className="flex justify-end gap-3">
          <Link
            to="/beranda"
            className="rounded-xl border-[1.5px] border-brand px-6 py-3 font-bold text-brand hover:bg-brand-soft"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-brand px-6 py-3 font-bold text-white hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
          >
            {isSubmitting ? "Menyimpan..." : "Kirim Laporan"}
          </button>
        </div>
      </form>
    </main>
  );
}