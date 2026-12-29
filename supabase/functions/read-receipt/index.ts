// Fisin fotografini okur. Fotograf saklanmaz, yazilmaz, loglanmaz.
// Gizli degerler (panelden girilir): GROQ_API_KEY, RC_SECRET_KEY
// Yayinlamadan once: 20 fislik test bu modelle yeniden gecmeli.
import { createClient } from "jsr:@supabase/supabase-js@2";
import { ask } from "./prompt.js";
const env = (k: string) => Deno.env.get(k) ?? "";
const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, apikey, authorization", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json" } });
const MODEL = "qwen/qwen3.8-27b", DAILY = 10, MAX = 9_000_000;

async function subscribed(user: string) {
  const r = await fetch("https://api.revenuecat.com/v1/subscribers/" + encodeURIComponent(user), { headers: { Authorization: "Bearer " + env("RC_SECRET_KEY") }, signal: AbortSignal.timeout(10_000) });
  if (!r.ok) throw new Error("rc");
  const e = (await r.json())?.subscriber?.entitlements?.full;
  return !!e && (e.expires_date === null || Date.parse(e.expires_date) > Date.now());
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return reply(405, { error: "method" });
  if (Number(req.headers.get("content-length") ?? 0) > MAX) return reply(413, { error: "size" });
  let b: { user?: unknown; images?: unknown };
  try { const t = await req.text(); if (t.length > MAX) return reply(413, { error: "size" }); b = JSON.parse(t); } catch { return reply(400, { error: "json" }); }
  const user = b.user, images = b.images;
  if (typeof user !== "string" || !/^[\w$:.-]{8,128}$/.test(user)) return reply(400, { error: "user" });
  if (!Array.isArray(images) || images.length < 1 || images.length > 3 || !images.every((x) => typeof x === "string" && /^\/9j\/[A-Za-z0-9+/=]+$/.test(x))) return reply(400, { error: "images" });
  try { if (!(await subscribed(user))) return reply(402, { error: "subscription" }); } catch { return reply(503, { error: "check" }); }
  const { data: left, error } = await db.rpc("take_read", { p_user: user, p_max: DAILY });
  if (error) return reply(503, { error: "limit" });
  if (!left) return reply(429, { error: "limit" });
  try {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", { method: "POST", signal: AbortSignal.timeout(80_000), headers: { Authorization: "Bearer " + env("GROQ_API_KEY"), "content-type": "application/json" },
      body: JSON.stringify({ model: MODEL, temperature: 0, response_format: { type: "json_object" }, messages: [{ role: "user", content: [{ type: "text", text: ask() }, ...images.map((x) => ({ type: "image_url", image_url: { url: "data:image/jpeg;base64," + x } }))] }] }) });
    if (r.status === 429) return reply(429, { error: "busy" });
    if (!r.ok) return reply(502, { error: "model" });
    return reply(200, JSON.parse((await r.json()).choices[0].message.content));
  } catch { return reply(502, { error: "model" }); }
});
