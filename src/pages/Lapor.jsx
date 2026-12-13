import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import { useLaporan } from "../context/laporanContext";

const inputClass =
  "w-full rounded-xl sm:rounded-[14px] border border-line bg-white px-3.5 py-3 text-sm sm:px-4 sm:py-3.5 sm:text-base outline-none transition focus:border-brand focus:ring-2 focus:ring-brand-soft";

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

  const isHilang = jenis === "hilang";
  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nama.trim()) return setError("Nama barang wajib diisi.");
    if (!form.lokasi.trim()) return setError("Lokasi wajib diisi.");
    if (form.ciri.trim().length < 10) return setError("Tulis ciri detail minimal 10 karakter.");
    if (/\d{8,}/.test(form.ciri.replace(/[\s-]/g, "")))
      return setError("Jangan menulis nomor telepon di kolom ciri.");
    setError("");
    tambah({ jenis, nama: form.nama, lokasi: form.lokasi, waktu: form.waktu });
    navigate("/beranda");
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        to="/beranda"
        className="mb-4 inline-flex items-center gap-1.5 text-xs text-muted hover:text-brand sm:mb-6 sm:gap-2 sm:text-sm"
      >
        <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Kembali
      </Link>

      <div className="mb-6 flex items-center gap-2 text-lg font-bold text-brand sm:mb-8 sm:gap-2.5 sm:text-[22px]">
        <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6" fill="currentColor" />
        SafeFind
      </div>

      <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">Buat laporan</h1>
      <p className="mb-5 mt-1.5 text-sm text-muted sm:mb-6 sm:mt-2 sm:text-base">
        Pilih peran kamu. Sistem akan mencocokkan laporan secara tertutup.
      </p>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 sm:gap-5 sm:p-6"
      >
        <div className="grid w-full grid-cols-2 rounded-xl bg-[#e6efec] p-1 sm:w-auto sm:self-start sm:rounded-[14px] sm:p-1.5">
          {[
            { id: "hilang", label: "Saya kehilangan" },
            { id: "temuan", label: "Saya menemukan" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setJenis(t.id)}
              className={`rounded-lg px-3 py-2 text-xs font-bold transition sm:rounded-[10px] sm:px-5 sm:py-2.5 sm:text-[15px] ${
                jenis === t.id ? "bg-white text-brand shadow-sm" : "text-muted"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
          <div className="flex flex-col gap-1.5 sm:gap-2">
            <label className="text-sm font-semibold sm:text-[15px]">Kategori barang</label>
            <select value={form.kategori} onChange={update("kategori")} className={inputClass}>
              {kategori.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5 sm:gap-2">
            <label className="text-sm font-semibold sm:text-[15px]">Nama barang</label>
            <input
              value={form.nama}
              onChange={update("nama")}
              placeholder="Contoh: Dompet hitam"
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-1.5 sm:gap-2">
            <label className="text-sm font-semibold sm:text-[15px]">
              {isHilang ? "Perkiraan lokasi kehilangan" : "Lokasi ditemukan"}
            </label>
            <input
              value={form.lokasi}
              onChange={update("lokasi")}
              placeholder="Contoh: Gedung Fakultas"
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-1.5 sm:gap-2">
            <label className="text-sm font-semibold sm:text-[15px]">Waktu kejadian</label>
            <select value={form.waktu} onChange={update("waktu")} className={inputClass}>
              {waktu.map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 sm:gap-2">
          <label className="text-sm font-semibold sm:text-[15px]">Ciri rahasia barang</label>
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
          <p className="text-xs text-muted sm:text-sm">Ciri ini tidak ditampilkan ke publik.</p>
        </div>

        <div className="rounded-xl bg-[#fcf0dc] px-3.5 py-3 text-xs leading-relaxed text-[#6b4208] sm:rounded-[14px] sm:px-4 sm:py-3.5 sm:text-[15px]">
          Jangan menulis nomor telepon atau data pribadi di kolom ciri. Gunakan obrolan di dalam aplikasi.
        </div>

        {error && (
          <p className="rounded-xl bg-[#fbdcdc] px-3.5 py-2.5 text-xs text-[#a32a2a] sm:rounded-[14px] sm:px-4 sm:py-3 sm:text-sm">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end sm:gap-3">
          <Link
            to="/beranda"
            className="w-full rounded-xl border-[1.5px] border-brand px-5 py-3 text-center text-sm font-bold text-brand hover:bg-brand-soft sm:w-auto sm:px-6 sm:text-base"
          >
            Batal
          </Link>
          <button
            type="submit"
            className="w-full rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 sm:w-auto sm:px-6 sm:text-base"
          >
            Kirim Laporan
          </button>
        </div>
      </form>
    </main>
  );
}