import { useEffect, useState } from "react";
import { LaporanContext } from "./laporanContext";

const KEY = "safefind-laporan";

const contoh = [
  { id: 1, jenis: "hilang", nama: "Dompet hitam", info: "Gedung Fakultas · Hari ini", status: "Kecocokan tervalidasi", tone: "green" },
  { id: 2, jenis: "temuan", nama: "Kunci motor", info: "Area parkir · Kemarin", status: "Mencari pemilik", tone: "amber" },
];

function muat() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(data) ? data : contoh;
  } catch {
    return contoh;
  }
}

export default function LaporanProvider({ children }) {
  const [laporan, setLaporan] = useState(muat);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(laporan));
  }, [laporan]);

  const tambah = ({ jenis, nama, lokasi, waktu }) => {
    const baru = {
      id: Date.now(),
      jenis,
      nama,
      info: `${lokasi} · ${waktu}`,
      status: jenis === "hilang" ? "Mencari temuan yang cocok" : "Mencari pemilik yang cocok",
      tone: "amber",
    };
    setLaporan((prev) => [baru, ...prev]);
  };

  return <LaporanContext.Provider value={{ laporan, tambah }}>{children}</LaporanContext.Provider>;
}