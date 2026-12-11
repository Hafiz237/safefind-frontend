import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";
import Dashboard from "./pages/Dashboard";
import Masuk from "./pages/Masuk";
import Beranda from "./pages/beranda";
import Lapor from "./pages/Lapor";
import Obrolan from "./pages/Obrolan";
import Admin from "./pages/Admin";
import LaporanProvider from "./context/LaporanProvider";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <LaporanProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/masuk" element={<Masuk key="masuk" mode="masuk" />} />
        <Route path="/daftar" element={<Masuk key="daftar" mode="daftar" />} />
        <Route path="/beranda" element={<Beranda />} />
        <Route path="/lapor" element={<Lapor />} />
        <Route path="/obrolan" element={<Obrolan />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </BrowserRouter>
    </LaporanProvider>
  </React.StrictMode>
);