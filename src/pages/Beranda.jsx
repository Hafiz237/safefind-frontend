import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck, Search, PackageCheck, LogOut } from "lucide-react";
import { useLaporan } from "../context/laporanContext";
import { supabase } from "../lib/supabase";

const tone = {
  green: "bg-brand-soft text-brand",
  amber: "bg-[#fdebd3] text-[#7a4a05]",
};

const jenisLabel = { hilang: "Kehilangan", temuan: "Temuan" };
const jenisTone = {
  hilang: "bg-[#e4ebf7] text-[#1f3a6e]",
  temuan: "bg-brand-soft text-brand",
};

export default function Beranda() {
  const { laporan, loading, error, cariKecocokan, user } = useLaporan();
  const navigate = useNavigate();
  const userId = user?.id;
  const [logoutError, setLogoutError] = useState("");
  const [hasilUntuk, setHasilUntuk] = useState(null);
  const [hasilKecocokan, setHasilKecocokan] = useState([]);
  const [cariLoading, setCariLoading] = useState(false);
  const [cariError, setCariError] = useState("");
  const [matches, setMatches] = useState([]);
  const [matchLoading, setMatchLoading] = useState(true);
  const [matchError, setMatchError] = useState("");
  const [matchActionId, setMatchActionId] = useState(null);

  const fetchMatches = useCallback(
    () => userId ? supabase.rpc("get_my_matches") : Promise.resolve({ data: [], error: null }),
    [userId]
  );

  const loadMatches = useCallback(async () => {
    const { data, error: queryError } = await fetchMatches();
    if (queryError) {
      setMatchError(queryError.message);
    } else {
      setMatches(data ?? []);
      setMatchError("");
    }
    setMatchLoading(false);
  }, [fetchMatches]);

  useEffect(() => {
    let active = true;
    fetchMatches().then(({ data, error: queryError }) => {
      if (!active) return;
      if (queryError) {
        setMatchError(queryError.message);
      } else {
        setMatches(data ?? []);
        setMatchError("");
      }
      setMatchLoading(false);
    });

    const channel = userId
      ? supabase
          .channel(`match-inbox-${userId}`)
          .on("postgres_changes", { event: "*", schema: "public", table: "matches" }, () => {
            if (active) loadMatches();
          })
          .subscribe()
      : null;

    return () => {
      active = false;
      if (channel) supabase.removeChannel(channel);
    };
  }, [fetchMatches, loadMatches, userId]);

  const handleCariKecocokan = async (reportId) => {
    setHasilUntuk(reportId);
    setHasilKecocokan([]);
    setCariError("");
    setCariLoading(true);

    try {
      setHasilKecocokan(await cariKecocokan(reportId));
    } catch (searchError) {
      setCariError(searchError instanceof Error ? searchError.message : "Gagal mencari laporan yang mirip.");
    } finally {
      setCariLoading(false);
    }
  };

  const handleAjukanObrolan = async (laporanSaya, calon) => {
    const lostReportId = laporanSaya.jenis === "hilang" ? laporanSaya.id : calon.id;
    const foundReportId = laporanSaya.jenis === "temuan" ? laporanSaya.id : calon.id;
    setMatchActionId(calon.id);
    setMatchError("");

    const { error: requestError } = await supabase.functions.invoke("create-match", {
      body: { lost_report_id: lostReportId, found_report_id: foundReportId },
    });

    if (requestError) {
      let message = requestError.message;
      if (requestError.context instanceof Response) {
        try {
          const details = await requestError.context.clone().json();
          message = details.error ?? details.message ?? message;
        } catch {
          // Keep the SDK message when the response body is not JSON.
        }
      }
      setMatchError(message);
    } else {
      await loadMatches();
    }
    setMatchActionId(null);
  };

  const handleRespond = async (matchId, approve) => {
    setMatchActionId(matchId);
    setMatchError("");
    const { error: responseError } = await supabase.rpc("respond_to_match", {
      p_match_id: matchId,
      p_approve: approve,
    });

    if (responseError) {
      setMatchError(responseError.message);
    } else {
      await loadMatches();
      if (approve) navigate(`/obrolan/${matchId}`);
    }
    setMatchActionId(null);
  };

  const handleLogout = async () => {
    setLogoutError("");
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) {
      setLogoutError(signOutError.message);
      return;
    }
    navigate("/", { replace: true });
  };

  const matchForReports = (reportId, otherReportId) =>
    matches.find((match) =>
      [match.my_report_id, match.other_report_id].includes(reportId)
      && [match.my_report_id, match.other_report_id].includes(otherReportId)
    );

  const incomingRequests = matches.filter((match) => match.status === "menunggu" && !match.requested_by_me);
  const outgoingRequests = matches.filter((match) => match.status === "menunggu" && match.requested_by_me);
  const openChats = matches.filter((match) => match.status === "disetujui" || match.status === "selesai");

  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex h-[72px] max-w-3xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5 text-[22px] font-bold text-brand">
            <ShieldCheck size={24} fill="currentColor" />
            SafeFind
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm font-semibold text-muted hover:text-brand"
          >
            <LogOut size={16} /> Keluar
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-4xl font-extrabold tracking-tight">Halo, ada yang bisa dibantu?</h1>
        {logoutError && <p className="mt-4 rounded-xl bg-[#fbdcdc] p-4 text-sm text-[#a32a2a]">{logoutError}</p>}

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <Link
            to="/lapor?jenis=hilang"
            className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-6 transition hover:border-brand"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e4ebf7] text-[#1f3a6e]">
              <Search size={20} />
            </span>
            <span className="text-xl font-bold">Saya kehilangan barang</span>
            <span className="text-sm text-muted">Laporkan barang yang hilang.</span>
          </Link>

          <Link
            to="/lapor?jenis=temuan"
            className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-6 transition hover:border-brand"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <PackageCheck size={20} />
            </span>
            <span className="text-xl font-bold">Saya menemukan barang</span>
            <span className="text-sm text-muted">Laporkan barang yang kamu temukan.</span>
          </Link>
        </div>

        <section className="mt-12">
          <h2 className="mb-4 text-2xl font-extrabold tracking-tight">Permintaan dan obrolan</h2>
          {matchError && <p className="mb-4 rounded-xl bg-[#fbdcdc] p-4 text-sm text-[#a32a2a]">{matchError}</p>}
          {matchLoading ? (
            <p className="rounded-2xl border border-dashed border-line bg-white p-6 text-center text-muted">
              Memuat permintaan obrolan...
            </p>
          ) : incomingRequests.length === 0 && outgoingRequests.length === 0 && openChats.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line bg-white p-6 text-center text-muted">
              Belum ada permintaan atau obrolan. Cari laporan yang mirip untuk mengajukan obrolan.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {incomingRequests.map((match) => (
                <div key={match.id} className="rounded-2xl border border-line bg-white p-5">
                  <p className="font-bold">Permintaan obrolan tentang {match.my_report_nama}</p>
                  <p className="mt-1 text-sm text-muted">
                    Laporan lain: {match.other_report_nama} · {match.other_report_lokasi}
                  </p>
                  <p className="mt-2 text-sm text-muted">Setujui hanya jika laporan tersebut tampak sesuai.</p>
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleRespond(match.id, true)}
                      disabled={matchActionId === match.id}
                      className="rounded-xl bg-brand px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
                    >
                      Setujui dan buka obrolan
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRespond(match.id, false)}
                      disabled={matchActionId === match.id}
                      className="rounded-xl border border-line px-4 py-2 text-sm font-bold text-muted disabled:opacity-60"
                    >
                      Tolak
                    </button>
                  </div>
                </div>
              ))}

              {outgoingRequests.map((match) => (
                <div key={match.id} className="rounded-2xl border border-line bg-white p-5">
                  <p className="font-bold">Menunggu persetujuan obrolan</p>
                  <p className="mt-1 text-sm text-muted">Laporan: {match.other_report_nama}</p>
                </div>
              ))}

              {openChats.map((match) => (
                <div key={match.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-bold">{match.other_report_nama}</p>
                    <p className="text-sm text-muted">
                      {match.other_report_kategori} · {match.other_report_lokasi}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-brand">
                      {match.status === "selesai" ? "Serah terima selesai" : "Obrolan disetujui"}
                    </p>
                  </div>
                  <Link
                    to={`/obrolan/${match.id}`}
                    className="self-start rounded-xl bg-brand px-4 py-2 text-sm font-bold text-white sm:self-auto"
                  >
                    Buka obrolan
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <h2 className="mb-4 mt-12 text-2xl font-extrabold tracking-tight">Laporan saya</h2>

        {error ? (
          <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-[#a32a2a]">{error}</p>
        ) : loading ? (
          <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-muted">Memuat laporan...</p>
        ) : laporan.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-muted">
            Belum ada laporan. Mulai dengan memilih salah satu kartu di atas.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {laporan.map((l) => (
              <div key={l.id} className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className={`rounded-full px-3 py-1 text-[13px] font-semibold ${jenisTone[l.jenis]}`}>
                    {jenisLabel[l.jenis]}
                  </span>
                  <span className={`rounded-full px-3 py-1 text-[13px] font-semibold ${tone[l.tone]}`}>
                    {l.status}
                  </span>
                </div>
                <h3 className="text-lg font-bold">{l.nama}</h3>
                <p className="text-sm text-muted">{l.info}</p>
                <button
                  type="button"
                  onClick={() => handleCariKecocokan(l.id)}
                  disabled={cariLoading && hasilUntuk === l.id}
                  className="mt-1 self-start rounded-[10px] border-[1.5px] border-brand px-4 py-2 text-sm font-bold text-brand hover:bg-brand-soft disabled:opacity-60"
                >
                  {cariLoading && hasilUntuk === l.id ? "Mencari..." : "Cari laporan yang mirip"}
                </button>

                {hasilUntuk === l.id && (
                  <div className="mt-2 rounded-xl bg-surface p-4">
                    <h4 className="font-bold">Laporan pasangan yang mungkin cocok</h4>
                    <p className="mb-3 mt-1 text-sm text-muted">
                      Ciri rahasia dan identitas pemilik tidak ditampilkan.
                    </p>
                    {cariError ? (
                      <p className="text-sm text-[#a32a2a]">{cariError}</p>
                    ) : cariLoading ? (
                      <p className="text-sm text-muted">Mencari laporan aktif...</p>
                    ) : hasilKecocokan.length === 0 ? (
                      <p className="text-sm text-muted">Belum ada laporan lain yang mirip.</p>
                    ) : (
                      <div className="flex flex-col gap-3">
                        {hasilKecocokan.map((calon) => {
                          const match = matchForReports(l.id, calon.id);
                          const alreadyRequested = match?.status === "menunggu";
                          const matchApproved = match?.status === "disetujui" || match?.status === "selesai";

                          return (
                            <div key={calon.id} className="rounded-xl border border-line bg-white p-4">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${jenisTone[calon.jenis]}`}>
                                  {jenisLabel[calon.jenis]}
                                </span>
                                <span className="text-xs font-semibold text-muted">
                                  Skor kemiripan {calon.match_score}/100
                                </span>
                              </div>
                              <h5 className="mt-2 font-bold">{calon.nama_barang}</h5>
                              <p className="text-sm text-muted">
                                {calon.kategori} · {calon.lokasi} · {calon.waktu_kejadian}
                              </p>
                              {matchApproved ? (
                                <Link
                                  to={`/obrolan/${match.id}`}
                                  className="mt-3 inline-flex rounded-xl bg-brand px-4 py-2 text-sm font-bold text-white"
                                >
                                  Buka obrolan
                                </Link>
                              ) : alreadyRequested ? (
                                <p className="mt-3 text-sm font-semibold text-muted">
                                  {match.requested_by_me ? "Menunggu persetujuan pihak lain" : "Ada permintaan obrolan untuk laporan ini"}
                                </p>
                              ) : match?.status === "ditolak" ? (
                                <p className="mt-3 text-sm text-muted">Permintaan obrolan sebelumnya ditolak.</p>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleAjukanObrolan(l, calon)}
                                  disabled={matchActionId === calon.id}
                                  className="mt-3 rounded-xl border-[1.5px] border-brand px-4 py-2 text-sm font-bold text-brand hover:bg-brand-soft disabled:opacity-60"
                                >
                                  {matchActionId === calon.id ? "Mengirim permintaan..." : "Ajukan obrolan"}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
