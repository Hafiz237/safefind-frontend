import { Navigate } from "react-router-dom";
import { useLaporan } from "../context/laporanContext";

export default function AuthRequired({ children }) {
  const { user, authLoading } = useLaporan();

  if (authLoading) {
    return <main className="p-8 text-center text-muted">Memeriksa sesi...</main>;
  }

  return user ? children : <Navigate to="/masuk" replace />;
}
