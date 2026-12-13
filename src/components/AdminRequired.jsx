import { Navigate } from "react-router-dom";
import { useLaporan } from "../context/laporanContext";

export default function AdminRequired({ children }) {
  const { user, authLoading } = useLaporan();

  if (authLoading) {
    return <main className="p-8 text-center text-muted">Memeriksa sesi...</main>;
  }

  if (!user) return <Navigate to="/masuk" replace />;
  if (user.app_metadata?.role !== "admin") return <Navigate to="/beranda" replace />;

  return children;
}
