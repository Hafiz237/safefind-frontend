import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";
import Dashboard from "./pages/Dashboard";
import Masuk from "./pages/Masuk";
import Beranda from "./pages/Beranda";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/masuk" element={<Masuk key="masuk" mode="masuk" />} />
        <Route path="/daftar" element={<Masuk key="daftar" mode="daftar" />} />
        <Route path="/beranda" element={<Beranda />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);