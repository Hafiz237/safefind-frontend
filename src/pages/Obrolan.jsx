import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Send, ShieldCheck } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useLaporan } from "../context/laporanContext";

const jamPesan = (value) =>
  new Date(value).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }).replace(":", ".");

export default function Obrolan() {
  const { matchId } = useParams();
  const { user } = useLaporan();
  const [match, setMatch] = useState(null);
  const [pesan, setPesan] = useState([]);
  const [teks, setTeks] = useState("");
  const [error, setError] = useState("");
  const [pageLoading, setPageLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [closing, setClosing] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState(false);
  const bawah = useRef(null);

  useEffect(() => {
    if (!user?.id || !matchId) return undefined;

    let active = true;
    let channel;

    const loadChat = async () => {
      const { data: myMatches, error: matchError } = await supabase.rpc("get_my_matches");
      if (!active) return;
      if (matchError) {
        setError(matchError.message);
        setPageLoading(false);
        return;
      }

      const selectedMatch = (myMatches ?? []).find((item) => item.id === matchId);
      if (!selectedMatch) {
        setError("Obrolan tidak ditemukan atau akun ini bukan pesertanya.");
        setPageLoading(false);
        return;
      }

      setMatch(selectedMatch);
      if (selectedMatch.status !== "disetujui" && selectedMatch.status !== "selesai") {
        setPageLoading(false);
        return;
      }

      const { data: messages, error: messagesError } = await supabase
        .from("messages")
        .select("id, sender_id, body, created_at")
        .eq("match_id", matchId)
        .order("created_at", { ascending: true });

      if (!active) return;
      if (messagesError) {
        setError(messagesError.message);
        setPageLoading(false);
        return;
      }
      setPesan(messages ?? []);

      channel = supabase
        .channel(`private-chat-${matchId}`)
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "messages", filter: `match_id=eq.${matchId}` },
          (payload) => {
            if (!active) return;
            setPesan((current) =>
              current.some((message) => message.id === payload.new.id)
                ? current
                : [...current, payload.new]
            );
          }
        )
        .subscribe();

      setPageLoading(false);
    };

    loadChat();

    return () => {
      active = false;
      if (channel) supabase.removeChannel(channel);
    };
  }, [matchId, user?.id]);

  useEffect(() => {
    bawah.current?.scrollIntoView({ behavior: "smooth" });
  }, [pesan]);

  const kirim = async (event) => {
    event.preventDefault();
    const body = teks.trim();
    if (!body || !user || match?.status !== "disetujui" || sending) return;

    setError("");
    setSending(true);
    const { data, error: sendError } = await supabase
      .from("messages")
      .insert({ match_id: matchId, sender_id: user.id, body })
      .select("id, sender_id, body, created_at")
      .single();

    if (sendError) {
      setError(sendError.message);
    } else {
      setPesan((current) => current.some((message) => message.id === data.id) ? current : [...current, data]);
      setTeks("");
    }
    setSending(false);
  };

  const tandaiSelesai = async () => {
    setError("");
    setClosing(true);
    const { error: closeError } = await supabase.rpc("complete_match", { p_match_id: matchId });

    if (closeError) {
      setError(closeError.message);
    } else {
      setMatch((current) => ({ ...current, status: "selesai" }));
      setKonfirmasi(false);
    }
    setClosing(false);
  };

  if (pageLoading) {
    return <main className="mx-auto max-w-5xl px-6 py-10 text-center text-muted">Memuat obrolan...</main>;
  }

  if (error && !match) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-10">
        <Link to="/beranda" className="mb-5 inline-flex items-center gap-2 text-sm text-muted hover:text-brand">
          <ArrowLeft size={16} /> Kembali
        </Link>
        <p className="rounded-xl bg-[#fbdcdc] p-4 text-sm text-[#a32a2a]">{error}</p>
      </main>
    );
  }

  if (match?.status === "menunggu") {
    return (
      <main className="mx-auto max-w-3xl px-6 py-10">
        <Link to="/beranda" className="mb-5 inline-flex items-center gap-2 text-sm text-muted hover:text-brand">
          <ArrowLeft size={16} /> Kembali
        </Link>
        <p className="rounded-2xl border border-line bg-white p-8 text-center text-muted">
          Permintaan obrolan masih menunggu persetujuan pemilik laporan lainnya.
        </p>
      </main>
    );
  }

  if (match?.status === "ditolak") {
    return (
      <main className="mx-auto max-w-3xl px-6 py-10">
        <Link to="/beranda" className="mb-5 inline-flex items-center gap-2 text-sm text-muted hover:text-brand">
          <ArrowLeft size={16} /> Kembali
        </Link>
        <p className="rounded-2xl border border-line bg-white p-8 text-center text-muted">
          Permintaan obrolan ini ditolak. Kamu tidak dapat mengirim pesan pada kecocokan ini.
        </p>
      </main>
    );
  }

  const chatSelesai = match?.status === "selesai";
  const pihakLain = match?.my_report_jenis === "hilang" ? "Pihak penemu" : "Pihak pemilik";

  return (
    <main className="mx-auto max-w-5xl px-6 py-8">
      <Link to="/beranda" className="mb-5 inline-flex items-center gap-2 text-sm text-muted hover:text-brand">
        <ArrowLeft size={16} /> Kembali
      </Link>

      {error && <p className="mb-4 rounded-xl bg-[#fbdcdc] p-4 text-sm text-[#a32a2a]">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <section className="flex h-[600px] flex-col overflow-hidden rounded-2xl border border-line bg-white">
          <div className="flex items-center gap-4 border-b border-line px-6 py-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-soft font-bold text-brand">
              {pihakLain[0]}
            </div>
            <div>
              <p className="text-lg font-bold">{pihakLain}</p>
              <p className="text-sm text-muted">Identitas pribadi tidak ditampilkan</p>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto bg-surface p-5">
            <span className="self-center rounded-full bg-brand-soft px-4 py-1.5 text-center text-[13px] font-semibold text-brand">
              Obrolan privat hanya untuk kedua pemilik laporan yang disetujui
            </span>

            {pesan.map((message) => {
              const milikSaya = message.sender_id === user?.id;
              return (
                <div
                  key={message.id}
                  className={`flex max-w-[78%] flex-col gap-1.5 rounded-[18px] border px-[18px] py-3.5 ${
                    milikSaya ? "self-end border-brand bg-brand text-white" : "self-start border-line bg-white"
                  }`}
                >
                  <p className="leading-relaxed">{message.body}</p>
                  <span className={`text-xs ${milikSaya ? "text-[#cfe5df]" : "text-muted"}`}>
                    {jamPesan(message.created_at)}
                  </span>
                </div>
              );
            })}

            {chatSelesai && (
              <span className="flex items-center gap-2 self-center rounded-full bg-brand-soft px-4 py-1.5 text-[13px] font-semibold text-brand">
                <CheckCircle2 size={14} /> Serah terima selesai. Obrolan ditutup.
              </span>
            )}
            <div ref={bawah} />
          </div>

          <form onSubmit={kirim} className="flex gap-3 border-t border-line bg-white p-4">
            <input
              value={teks}
              onChange={(event) => setTeks(event.target.value)}
              disabled={chatSelesai || sending}
              maxLength={5000}
              placeholder={chatSelesai ? "Obrolan sudah ditutup" : "Tulis pesan"}
              className="flex-1 rounded-[14px] border border-line px-4 py-3 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand-soft disabled:bg-surface"
            />
            <button
              type="submit"
              disabled={chatSelesai || sending || !teks.trim()}
              className="flex items-center gap-2 rounded-xl bg-brand px-6 font-bold text-white hover:opacity-90 disabled:opacity-40"
            >
              <Send size={16} /> {sending ? "Mengirim..." : "Kirim"}
            </button>
          </form>
        </section>

        <aside className="flex h-fit flex-col gap-4 rounded-2xl border border-line bg-white p-6">
          <div className="flex items-center gap-2 text-xl font-bold text-brand">
            <ShieldCheck size={20} fill="currentColor" /> Detail laporan
          </div>

          <dl className="flex flex-col gap-2.5">
            {[
              ["Barang", match?.other_report_nama],
              ["Jenis", match?.other_report_jenis === "temuan" ? "Temuan" : "Kehilangan"],
              ["Lokasi", match?.other_report_lokasi],
              ["Waktu", match?.other_report_waktu],
            ].map(([label, value]) => (
              <div key={label} className="flex gap-4">
                <dt className="w-16 shrink-0 text-muted">{label}</dt>
                <dd className="font-bold">{value}</dd>
              </div>
            ))}
          </dl>

          <p className="rounded-[14px] bg-[#fcf0dc] px-4 py-3.5 text-[15px] leading-relaxed text-[#6b4208]">
            Pilih titik temu di tempat ramai. Hindari membagikan data pribadi di obrolan.
          </p>

          {chatSelesai ? (
            <p className="rounded-xl bg-brand-soft py-3.5 text-center font-bold text-brand">Serah terima selesai</p>
          ) : konfirmasi ? (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted">Tandai serah terima selesai? Obrolan akan menjadi read-only.</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={tandaiSelesai}
                  disabled={closing}
                  className="flex-1 rounded-xl bg-brand py-3 text-sm font-bold text-white disabled:opacity-60"
                >
                  {closing ? "Memproses..." : "Ya, selesai"}
                </button>
                <button
                  type="button"
                  onClick={() => setKonfirmasi(false)}
                  disabled={closing}
                  className="flex-1 rounded-xl border-[1.5px] border-brand py-3 text-sm font-bold text-brand hover:bg-brand-soft"
                >
                  Batal
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setKonfirmasi(true)}
              className="rounded-xl bg-brand py-3.5 font-bold text-white hover:opacity-90"
            >
              Tandai Serah Terima Selesai
            </button>
          )}
        </aside>
      </div>
    </main>
  );
}
