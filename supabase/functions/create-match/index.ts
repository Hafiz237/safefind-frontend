import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return jsonResponse({ error: "Authentication required" }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return jsonResponse({ error: "Server configuration is incomplete" }, 500);
  }

  const authClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser();

  if (authError || !authData.user) {
    return jsonResponse({ error: "Invalid or expired session" }, 401);
  }

  let payload: { lost_report_id?: unknown; found_report_id?: unknown; proof_text?: unknown };
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: "Request body must be valid JSON" }, 400);
  }

  const { lost_report_id: lostReportId, found_report_id: foundReportId } = payload;
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  if (
    typeof lostReportId !== "string" ||
    typeof foundReportId !== "string" ||
    !uuidPattern.test(lostReportId) ||
    !uuidPattern.test(foundReportId) ||
    lostReportId === foundReportId
  ) {
    return jsonResponse({ error: "Valid lost_report_id and found_report_id are required" }, 400);
  }

  // Bukti kepemilikan wajib: dibandingkan oleh pemilik laporan lain sebelum ia menyetujui obrolan.
  const proofText = typeof payload.proof_text === "string" ? payload.proof_text.trim() : "";
  if (proofText.length < 10 || proofText.length > 1000) {
    return jsonResponse({ error: "Bukti harus diisi 10 sampai 1000 karakter" }, 400);
  }
  if (/\d{8,}/.test(proofText.replace(/[\s-]/g, ""))) {
    return jsonResponse({ error: "Jangan menulis nomor telepon di bukti" }, 400);
  }

  // This key is used only inside the Edge Function, never in frontend code.
  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: reports, error: reportsError } = await adminClient
    .from("reports")
    .select("id, user_id, jenis, status")
    .in("id", [lostReportId, foundReportId]);

  if (reportsError) {
    console.error("create-match report validation failed", reportsError);
    return jsonResponse({ error: "Could not validate reports" }, 500);
  }

  if (!reports || reports.length !== 2) {
    return jsonResponse({ error: "One or both reports were not found" }, 404);
  }

  const lostReport = reports.find((report) => report.id === lostReportId);
  const foundReport = reports.find((report) => report.id === foundReportId);

  if (!lostReport || !foundReport || lostReport.jenis !== "hilang" || foundReport.jenis !== "temuan") {
    return jsonResponse({ error: "The selected reports must be a lost report and a found report" }, 400);
  }

  if (lostReport.status !== "aktif" || foundReport.status !== "aktif") {
    return jsonResponse({ error: "Both reports must be active" }, 409);
  }

  if (lostReport.user_id === foundReport.user_id) {
    return jsonResponse({ error: "You cannot match two reports from the same user" }, 400);
  }

  const userId = authData.user.id;
  if (lostReport.user_id !== userId && foundReport.user_id !== userId) {
    return jsonResponse({ error: "You must own one of the reports" }, 403);
  }

  const { data: match, error: matchError } = await adminClient
    .from("matches")
    .insert({
      lost_report_id: lostReportId,
      found_report_id: foundReportId,
      requested_by: userId,
      proof_text: proofText,
      status: "menunggu",
    })
    .select("id, status, created_at")
    .single();

  if (matchError?.code === "23505") {
    return jsonResponse({ error: "A match for these reports already exists" }, 409);
  }

  if (matchError || !match) {
    return jsonResponse({ error: "Could not create match" }, 500);
  }

  return jsonResponse({ match }, 201);
});
