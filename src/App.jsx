import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import LaporanProvider from "./context/LaporanProvider";
import AuthRequired from "./components/AuthRequired";
import AdminRequired from "./components/AdminRequired";

// Halaman lain dimuat saat dibutuhkan agar bundle awal lebih kecil.
const Masuk = lazy(() => import("./pages/Masuk"));
const LupaSandi = lazy(() => import("./pages/LupaSandi"));
const AturUlangSandi = lazy(() => import("./pages/AturUlangSandi"));
const Beranda = lazy(() => import("./pages/Beranda"));
const Lapor = lazy(() => import("./pages/Lapor"));
const Obrolan = lazy(() => import("./pages/Obrolan"));
const Admin = lazy(() => import("./pages/Admin"));
const NotFound = lazy(() => import("./pages/NotFound"));

export default function App() {
  return (
    <LaporanProvider>
      <BrowserRouter>
        <Suspense fallback={<main className="p-8 text-center text-muted">Memuat...</main>}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/masuk" element={<Masuk key="masuk" mode="masuk" />} />
            <Route path="/daftar" element={<Masuk key="daftar" mode="daftar" />} />
            <Route path="/lupa-sandi" element={<LupaSandi />} />
            <Route path="/atur-ulang-sandi" element={<AturUlangSandi />} />
            <Route path="/beranda" element={<AuthRequired><Beranda /></AuthRequired>} />
            <Route path="/lapor" element={<AuthRequired><Lapor /></AuthRequired>} />
            <Route path="/obrolan/:matchId" element={<AuthRequired><Obrolan /></AuthRequired>} />
            <Route path="/admin" element={<AdminRequired><Admin /></AdminRequired>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </LaporanProvider>
  );
}
