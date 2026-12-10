import { NavLink, Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

const links = [
  { to: "/", label: "Beranda" },
  { to: "/lapor", label: "Lapor Barang" },
  { to: "/laporan-saya", label: "Laporan Saya" },
  { to: "/obrolan", label: "Obrolan" },
];

export default function Navbar() {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between px-6">
        <div className="flex items-center gap-5">
          <Link to="/" className="mr-4 flex items-center gap-2.5 text-[22px] font-bold text-brand">
            <ShieldCheck size={24} fill="currentColor" className="text-brand" />
            SafeFind
          </Link>
          <nav className="flex items-center gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                className={({ isActive }) =>
                  `rounded-full px-[18px] py-2.5 text-base transition ${
                    isActive ? "bg-brand-soft font-semibold text-brand" : "text-muted hover:text-brand"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>
        <Link to="/lapor" className="rounded-xl bg-brand px-[18px] py-2.5 text-sm font-bold text-white hover:opacity-90">
          Buat Laporan
        </Link>
      </div>
    </header>
  );
}