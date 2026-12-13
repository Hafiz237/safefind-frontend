import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";
import Dashboard from "./pages/Dashboard";
import Masuk from "./pages/Masuk";
import Beranda from "./pages/Beranda";
import Lapor from "./pages/Lapor";
import Obrolan from "./pages/Obrolan";
import Admin from "./pages/Admin";
import LaporanProvider from "./context/LaporanProvider";
import AuthRequired from "./components/AuthRequired";
import AdminRequired from "./components/AdminRequired";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <LaporanProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/masuk" element={<Masuk key="masuk" mode="masuk" />} />
        <Route path="/daftar" element={<Masuk key="daftar" mode="daftar" />} />
        <Route path="/beranda" element={<AuthRequired><Beranda /></AuthRequired>} />
        <Route path="/lapor" element={<AuthRequired><Lapor /></AuthRequired>} />
        <Route path="/obrolan/:matchId" element={<AuthRequired><Obrolan /></AuthRequired>} />
        <Route path="/admin" element={<AdminRequired><Admin /></AdminRequired>} />
      </Routes>
    </BrowserRouter>
    </LaporanProvider>
  </React.StrictMode>
);