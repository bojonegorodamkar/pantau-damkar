// Supabase Edge Function "sync-sadam": tombol "Sinkronkan sekarang" di admin.html.
// Hanya admin (tabel public.admins) yang boleh memanggil. Fungsi ini menjalankan workflow GitHub
// "Tarik data SADAM" memakai token GitHub yang disimpan di Supabase Secrets (GH_TOKEN), bukan di halaman.
// Token GitHub: fine-grained, hanya repo pantau-damkar, izin Actions: Read and write.
import { createClient } from "npm:@supabase/supabase-js@2";

const REPO = "bojonegorodamkar/pantau-damkar";
const PUBLISHABLE = "sb_publishable_rDpwYBMTO_ML0DUIkcC7vQ_-uM80A0k"; // kunci publik (sama dengan config.js)
const MODUL = ["odod kebakaran penyelamatan", "inspeksi", "odod kebakaran penyelamatan inspeksi"];
const CORS = {
  "Access-Control-Allow-Origin": "https://bojonegorodamkar.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ ok: false, pesan: "Pakai POST" }, 405);

  // 1. Pastikan pemanggil adalah admin (pakai sesi login admin dari halaman admin).
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, PUBLISHABLE, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: admin, error } = await sb.rpc("is_admin");
  if (error || admin !== true) return json({ ok: false, pesan: "Bukan admin" }, 403);

  // 2. Modul yang ditarik (hanya pilihan yang dikenal).
  let modul = MODUL[0];
  try {
    const b = await req.json();
    if (MODUL.includes(b?.modul)) modul = b.modul;
  } catch (_) { /* pakai bawaan */ }

  // 3. Jalankan workflow GitHub.
  const tok = Deno.env.get("GH_TOKEN");
  if (!tok) return json({ ok: false, pesan: "GH_TOKEN belum disimpan di Supabase Secrets" }, 500);
  const r = await fetch(`https://api.github.com/repos/${REPO}/actions/workflows/tarik-sadam.yml/dispatches`, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + tok,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "pantau-damkar-admin",
    },
    body: JSON.stringify({ ref: "main", inputs: { modul, coba: "false" } }),
  });
  if (r.status !== 204) return json({ ok: false, pesan: `GitHub menolak (${r.status})` }, 502);
  return json({ ok: true, modul });
});
