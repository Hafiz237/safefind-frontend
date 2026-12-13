import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Plus, Save, ShieldCheck, Trash2, X } from "lucide-react";
import { supabase } from "../lib/supabase";

const inputClass =
  "w-full rounded-[14px] border border-line bg-white px-4 py-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand-soft";
const categories = ["Dompet", "Ponsel", "Kunci", "Tas", "Kartu identitas", "Elektronik", "Lainnya"];
const statuses = ["aktif", "cocok", "selesai", "ditutup"];
const initialForm = {
  user_id: "",
  jenis: "hilang",
  kategori: categories[0],
  nama_barang: "",
  lokasi: "",
  waktu_kejadian: "Hari ini",
  ciri_rahasia: "",
  status: "aktif",
};

export default function Admin() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    Promise.all([
      supabase
        .from("reports")
        .select("id, user_id, jenis, kategori, nama_barang, lokasi, waktu_kejadian, ciri_rahasia, status, created_at")
        .order("created_at", { ascending: false }),
      supabase.from("profiles").select("id, full_name").order("full_name"),
    ]).then(([reportsResult, profilesResult]) => {
      if (!active) return;
      if (reportsResult.error) setError(reportsResult.error.message);
      else setReports(reportsResult.data ?? []);
      if (profilesResult.error) setError(profilesResult.error.message);
      else setProfiles(profilesResult.data ?? []);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const stats = [
    { label: "Total laporan", value: reports.length },
    { label: "Laporan aktif", value: reports.filter((report) => report.status === "aktif").length },
    { label: "Kecocokan", value: reports.filter((report) => report.status === "cocok").length },
    { label: "Selesai", value: reports.filter((report) => report.status === "selesai").length },
  ];

  const updateForm = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const editReport = (report) => {
    setForm({
      user_id: report.user_id,
      jenis: report.jenis,
      kategori: report.kategori,
      nama_barang: report.nama_barang,
      lokasi: report.lokasi,
      waktu_kejadian: report.waktu_kejadian,
      ciri_rahasia: report.ciri_rahasia,
      status: report.status,
    });
    setEditingId(report.id);
    setNotice("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveReport = async (event) => {
    event.preventDefault();
    if (!form.user_id) return setError("Pilih pemilik laporan terlebih dahulu.");
    if (!form.nama_barang.trim() || !form.lokasi.trim() || !form.ciri_rahasia.trim()) {
      return setError("Nama barang, lokasi, dan ciri rahasia wajib diisi.");
    }

    setSaving(true);
    setError("");
    setNotice("");
    const payload = {
      ...form,
      nama_barang: form.nama_barang.trim(),
      lokasi: form.lokasi.trim(),
      ciri_rahasia: form.ciri_rahasia.trim(),
    };

    const result = editingId
      ? await supabase.from("reports").update(payload).eq("id", editingId).select().single()
      : await supabase.from("reports").insert(payload).select().single();

    if (result.error) {
      setError(result.error.message);
    } else {
      if (editingId) {
        setReports((current) => current.map((report) => report.id === editingId ? result.data : report));
        setNotice("Laporan berhasil diperbarui.");
      } else {
        setReports((current) => [result.data, ...current]);
        setNotice("Laporan berhasil dibuat.");
      }
      resetForm();
    }
    setSaving(false);
  };

  const deleteReport = async (report) => {
    if (!window.confirm(`Hapus laporan “${report.nama_barang}” secara permanen?`)) return;

    setError("");
    setNotice("");
    const { error: deleteError } = await supabase.from("reports").delete().eq("id", report.id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setReports((current) => current.filter((item) => item.id !== report.id));
    if (editingId === report.id) resetForm();
    setNotice("Laporan berhasil dihapus.");
  };

  const logout = async () => {
    const { error: logoutError } = await supabase.auth.signOut();
    if (logoutError) {
      setError(logoutError.message);
      return;
    }
    navigate("/", { replace: true });
  };

  const profileName = (userId) => profiles.find((profile) => profile.id === userId)?.full_name || userId;

  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex h-[72px] max-w-5xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5 text-[22px] font-bold text-brand">
            <ShieldCheck size={24} fill="currentColor" />
            SafeFind
            <span className="ml-2 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold">Admin</span>
          </div>
          <button onClick={logout} className="flex items-center gap-2 text-sm font-semibold text-muted hover:text-brand">
            <LogOut size={16} /> Keluar
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-12">
        <h1 className="text-4xl font-extrabold tracking-tight">Panel admin</h1>
        <p className="mt-2 text-muted">Kelola laporan. Akses ini dibatasi untuk akun dengan role admin.</p>

        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-line bg-white p-5">
              <p className="text-4xl font-extrabold text-brand">{stat.value}</p>
              <p className="mt-1 text-sm text-muted">{stat.label}</p>
            </div>
          ))}
        </div>

        <section className="mt-10 rounded-2xl border border-line bg-white p-6">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold">{editingId ? "Edit laporan" : "Tambah laporan"}</h2>
              <p className="mt-1 text-sm text-muted">Ciri rahasia hanya dapat diakses pemilik dan admin.</p>
            </div>
            {editingId ? (
              <button type="button" onClick={resetForm} className="flex items-center gap-2 text-sm font-semibold text-muted">
                <X size={16} /> Batal edit
              </button>
            ) : (
              <Plus size={20} className="text-brand" />
            )}
          </div>

          <form onSubmit={saveReport} className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm font-semibold">
              Pemilik laporan
              <select value={form.user_id} onChange={updateForm("user_id")} className={inputClass} required>
                <option value="">Pilih pengguna</option>
                {profiles.map((profile) => (
                  <option key={profile.id} value={profile.id}>
                    {profile.full_name || "Tanpa nama"} · {profile.id.slice(0, 8)}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm font-semibold">
              Jenis laporan
              <select value={form.jenis} onChange={updateForm("jenis")} className={inputClass}>
                <option value="hilang">Kehilangan</option>
                <option value="temuan">Temuan</option>
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm font-semibold">
              Kategori
              <select value={form.kategori} onChange={updateForm("kategori")} className={inputClass}>
                {categories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm font-semibold">
              Nama barang
              <input value={form.nama_barang} onChange={updateForm("nama_barang")} className={inputClass} required />
            </label>
            <label className="flex flex-col gap-2 text-sm font-semibold">
              Lokasi
              <input value={form.lokasi} onChange={updateForm("lokasi")} className={inputClass} required />
            </label>
            <label className="flex flex-col gap-2 text-sm font-semibold">
              Waktu kejadian
              <input value={form.waktu_kejadian} onChange={updateForm("waktu_kejadian")} className={inputClass} required />
            </label>
            <label className="flex flex-col gap-2 text-sm font-semibold sm:col-span-2">
              Ciri rahasia
              <textarea value={form.ciri_rahasia} onChange={updateForm("ciri_rahasia")} className={inputClass} rows={3} required />
            </label>
            <label className="flex flex-col gap-2 text-sm font-semibold">
              Status
              <select value={form.status} onChange={updateForm("status")} className={inputClass}>
                {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </label>
            <div className="flex items-end gap-3">
              <button
                type="submit"
                disabled={saving || loading}
                className="flex items-center gap-2 rounded-xl bg-brand px-5 py-3 font-bold text-white disabled:opacity-60"
              >
                <Save size={16} /> {saving ? "Menyimpan..." : editingId ? "Simpan perubahan" : "Buat laporan"}
              </button>
              {editingId && <span className="text-xs text-muted">ID: {editingId.slice(0, 8)}</span>}
            </div>
          </form>

          {error && <p className="mt-4 rounded-xl bg-[#fbdcdc] p-4 text-sm text-[#a32a2a]">{error}</p>}
          {notice && <p className="mt-4 rounded-xl bg-brand-soft p-4 text-sm text-brand">{notice}</p>}
        </section>

        <section className="mt-12">
          <h2 className="mb-4 text-2xl font-extrabold">Semua laporan</h2>
          {loading ? (
            <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-muted">Memuat laporan...</p>
          ) : reports.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-muted">Belum ada laporan.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {reports.map((report) => (
                <article key={report.id} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
                        {report.jenis === "hilang" ? "Kehilangan" : "Temuan"}
                      </span>
                      <span className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-muted">{report.status}</span>
                      <span className="text-xs text-muted">{report.kategori}</span>
                    </div>
                    <h3 className="mt-2 text-lg font-bold">{report.nama_barang}</h3>
                    <p className="text-sm text-muted">
                      {report.lokasi} · {report.waktu_kejadian} · Pemilik: {profileName(report.user_id)}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => editReport(report)}
                      className="rounded-xl border border-brand px-4 py-2 text-sm font-bold text-brand hover:bg-brand-soft"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteReport(report)}
                      className="flex items-center gap-2 rounded-xl border border-[#f0b9b9] px-4 py-2 text-sm font-bold text-[#a32a2a] hover:bg-[#fbdcdc]"
                    >
                      <Trash2 size={15} /> Hapus
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
