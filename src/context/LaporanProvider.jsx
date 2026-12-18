import { useEffect, useRef, useState } from "react";
import { LaporanContext } from "./laporanContext";
import { supabase } from "../lib/supabase";

function mapLaporan(row) {
  const status = row.status === "cocok" || row.status === "selesai"
    ? "Kecocokan tervalidasi"
    : row.status === "ditutup"
      ? "Ditutup"
      : row.jenis === "hilang"
        ? "Mencari temuan yang cocok"
        : "Mencari pemilik yang cocok";

  return {
    id: row.id,
    jenis: row.jenis,
    nama: row.nama_barang,
    info: `${row.lokasi} · ${row.waktu_kejadian}`,
    statusRaw: row.status,
    status,
    tone: row.status === "cocok" || row.status === "selesai" ? "green" : "amber",
  };
}

export default function LaporanProvider({ children }) {
  const [laporan, setLaporan] = useState([]);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const currentUserId = useRef(null);
  const userId = user?.id;

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      const nextUserId = nextUser?.id ?? null;
      const userChanged = currentUserId.current !== nextUserId;
      currentUserId.current = nextUserId;

      setUser(nextUser);
      setAuthLoading(false);

      if (userChanged) {
        setLoading(Boolean(nextUser));
        setError("");
        if (!nextUser) setLaporan([]);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) return undefined;

    let active = true;
    supabase
      .from("reports")
      .select("id, jenis, nama_barang, lokasi, waktu_kejadian, status")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .then(({ data, error: queryError }) => {
        if (!active) return;

        if (queryError) {
          setError(`Gagal memuat laporan: ${queryError.message}`);
          setLaporan([]);
        } else {
          setError("");
          setLaporan((data ?? []).map(mapLaporan));
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const cariKecocokan = async (reportId) => {
    if (!user) throw new Error("Silakan masuk terlebih dahulu untuk mencari kecocokan.");

    const { data, error: matchError } = await supabase.rpc("find_similar_reports", {
      p_report_id: reportId,
    });

    if (matchError) throw matchError;
    return data ?? [];
  };

  const tambah = async ({ jenis, kategori, nama, lokasi, waktu, ciri }) => {
    if (!user) throw new Error("Silakan masuk terlebih dahulu untuk membuat laporan.");

    const { data, error: insertError } = await supabase
      .from("reports")
      .insert({
        user_id: user.id,
        jenis,
        kategori,
        nama_barang: nama.trim(),
        lokasi: lokasi.trim(),
        waktu_kejadian: waktu,
        ciri_rahasia: ciri.trim(),
      })
      .select("id, jenis, nama_barang, lokasi, waktu_kejadian, status")
      .single();

    if (insertError) throw insertError;

    const laporanBaru = mapLaporan(data);
    setLaporan((current) => [laporanBaru, ...current]);
    return laporanBaru;
  };

  // Tutup laporan lewat fungsi database agar permintaan obrolan yang menunggu ikut ditolak.
  const tutup = async (reportId) => {
    if (!user) throw new Error("Silakan masuk terlebih dahulu.");

    const { error: closeError } = await supabase.rpc("close_report", { p_report_id: reportId });
    if (closeError) throw closeError;

    setLaporan((current) =>
      current.map((item) =>
        item.id === reportId ? { ...item, statusRaw: "ditutup", status: "Ditutup", tone: "amber" } : item
      )
    );
  };

  const hapus = async (reportId) => {
    if (!user) throw new Error("Silakan masuk terlebih dahulu.");

    const { error: deleteError } = await supabase
      .from("reports")
      .delete()
      .eq("id", reportId)
      .eq("user_id", user.id);
    if (deleteError) throw deleteError;

    setLaporan((current) => current.filter((item) => item.id !== reportId));
  };

  return (
    <LaporanContext.Provider
      value={{ laporan, tambah, tutup, hapus, cariKecocokan, user, authLoading, loading, error }}
    >
      {children}
    </LaporanContext.Provider>
  );
}
