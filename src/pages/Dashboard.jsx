import { Link } from "react-router-dom";
import { ShieldCheck, Lock, FileText, Search, MessageCircle, CheckCircle2, EyeOff, UserCheck } from "lucide-react";

const langkah = [
  {
    icon: FileText,
    judul: "Buat laporan",
    isi: "Pilih kehilangan atau temuan, isi data barang, lalu tulis ciri rahasia yang hanya diketahui pemilik.",
  },
  {
    icon: Search,
    judul: "Cari yang cocok",
    isi: "SafeFind menampilkan laporan lawan yang mirip. Ciri rahasia dan identitas pemilik tidak ikut tampil.",
  },
  {
    icon: UserCheck,
    judul: "Ajukan dengan bukti",
    isi: "Pengaju menulis bukti. Pemilik laporan lain membandingkannya dengan ciri rahasianya sebelum menyetujui.",
  },
  {
    icon: MessageCircle,
    judul: "Serah terima",
    isi: "Obrolan privat terbuka setelah disetujui. Tentukan titik temu di tempat ramai lalu tandai selesai.",
  },
];

const jaminan = [
  {
    icon: EyeOff,
    judul: "Ciri rahasia tersembunyi",
    isi: "Hanya pemilik laporan yang dapat membaca ciri rahasianya. Pengguna lain tidak pernah melihatnya.",
  },
  {
    icon: Lock,
    judul: "Tanpa nomor telepon publik",
    isi: "Semua komunikasi lewat obrolan di dalam aplikasi, jadi data pribadimu tidak perlu dibagikan.",
  },
  {
    icon: CheckCircle2,
    judul: "Obrolan hanya setelah disetujui",
    isi: "Tidak ada yang bisa mengirim pesan sebelum pihak lain memeriksa bukti dan menyetujuinya.",
  },
];

const faq = [
  {
    q: "Siapa yang bisa melihat laporanku?",
    a: "Hanya kamu dan admin yang bisa membaca laporan lengkapnya. Pengguna lain hanya melihat nama barang, kategori, lokasi, dan waktu saat hasil pencarian laporan yang mirip.",
  },
  {
    q: "Apa itu ciri rahasia?",
    a: "Ciri yang hanya diketahui pemilik atau penemu, misalnya isi dompet, stiker di bagian dalam, atau gantungan kunci khusus. Ciri ini dipakai untuk memastikan barang diserahkan ke orang yang tepat.",
  },
  {
    q: "Apakah aku harus membagikan nomor telepon?",
    a: "Tidak. Gunakan obrolan di dalam aplikasi. Hindari menulis data pribadi di kolom ciri maupun di obrolan.",
  },
  {
    q: "Bagaimana kalau permintaan obrolanku ditolak?",
    a: "Artinya pemilik laporan lain menilai buktimu belum sesuai. Kamu bisa mencari laporan lain yang lebih cocok.",
  },
];

export default function Dashboard() {
  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex h-[72px] max-w-5xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5 text-[22px] font-bold text-brand">
            <ShieldCheck size={24} fill="currentColor" />
            SafeFind
          </div>
          <nav className="flex items-center gap-5 text-sm font-semibold">
            <a href="#cara-kerja" className="hidden text-muted hover:text-brand sm:inline">Cara kerja</a>
            <a href="#faq" className="hidden text-muted hover:text-brand sm:inline">FAQ</a>
            <Link to="/masuk" className="text-brand hover:underline">Masuk</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="flex flex-col items-center px-6 py-20 text-center lg:py-28">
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
        </section>

        <section id="cara-kerja" className="mx-auto max-w-5xl scroll-mt-6 px-6 py-16">
          <h2 className="text-center text-3xl font-extrabold tracking-tight">Cara kerja</h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-muted">Empat langkah dari laporan sampai barang kembali.</p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {langkah.map((item, index) => {
              const Icon = item.icon;
              return (
                <div key={item.judul} className="rounded-2xl border border-line bg-white p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <Icon size={20} />
                  </span>
                  <p className="mt-4 text-sm font-semibold text-muted">Langkah {index + 1}</p>
                  <h3 className="mt-1 text-lg font-bold">{item.judul}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{item.isi}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-white px-6 py-16">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-center text-3xl font-extrabold tracking-tight">Dirancang untuk privasi</h2>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {jaminan.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.judul} className="rounded-2xl border border-line bg-surface p-6">
                    <Icon size={22} className="text-brand" />
                    <h3 className="mt-4 text-lg font-bold">{item.judul}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{item.isi}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-3xl scroll-mt-6 px-6 py-16">
          <h2 className="text-center text-3xl font-extrabold tracking-tight">Pertanyaan umum</h2>
          <div className="mt-8 flex flex-col gap-3">
            {faq.map((item) => (
              <details key={item.q} className="group rounded-2xl border border-line bg-white p-5">
                <summary className="cursor-pointer list-none font-bold marker:hidden">{item.q}</summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-line px-6 py-8 text-center text-sm text-muted">
        <div className="mb-2 flex items-center justify-center gap-2 font-bold text-brand">
          <ShieldCheck size={18} fill="currentColor" /> SafeFind
        </div>
        © 2026 SafeFind. Platform pencocokan barang hilang dan temuan.
      </footer>
    </>
  );
}
