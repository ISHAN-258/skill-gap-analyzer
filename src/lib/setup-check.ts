import "server-only";
import { aiWorks, type AiProblem } from "./ai";
import { SKILLS } from "./data/skills";
import { aiKey, missingKeys, supabaseEnv } from "./env";
import { adminDb, timedFetch } from "./supabase";

export type Check = "ok" | "missing" | "url" | "anon" | "service" | "swapped" | "sql" | "paused";
export type Setup = { supabase: Check; missing: string[]; emails: "off" | "confirm" | "closed" | "unknown"; ai: AiProblem | null };

/** What kind of Supabase key this is, read from the key itself. */
function kind(key: string): "public" | "secret" | "unknown" {
  if (key.startsWith("sb_publishable_")) return "public";
  if (key.startsWith("sb_secret_")) return "secret";
  try {
    const role = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()).role;
    return role === "anon" ? "public" : role === "service_role" ? "secret" : "unknown";
  } catch { return "unknown"; }
}

async function look(): Promise<Setup> {
  const missing = missingKeys();
  const out: Setup = { supabase: missing.length ? "missing" : "ok", missing, emails: "unknown", ai: aiKey() ? await aiWorks() : "off" };
  if (missing.length) return out;
  const { url, anon, service } = supabaseEnv();
  if (kind(anon) === "secret" || kind(service) === "public") return { ...out, supabase: "swapped" };
  try {
    if (!/^https?:$/.test(new URL(url).protocol)) return { ...out, supabase: "url" };
    const res = await timedFetch(`${url}/auth/v1/settings`, { headers: { apikey: anon }, cache: "no-store" });
    if (res.status === 401 || res.status === 403) return { ...out, supabase: "anon" };
    if (!res.ok) return { ...out, supabase: res.status >= 500 ? "paused" : "url" };
    const settings = await res.json() as { mailer_autoconfirm?: boolean; disable_signup?: boolean };
    out.emails = settings.disable_signup ? "closed" : settings.mailer_autoconfirm ? "off" : "confirm";
  } catch { return { ...out, supabase: "url" }; }
  const { data, error, status } = await adminDb().from("skills").select("skill_id");
  if (error) out.supabase = status === 401 || status === 403 ? "service" : "sql";
  else if (data.length < SKILLS.length) out.supabase = "sql";
  return out;
}

let last: { at: number; result: Promise<Setup> } | null = null;
/** The page is open to everyone, so a result is reused for a minute. */
export function checkSetup() {
  if (!last || Date.now() - last.at > 60_000) last = { at: Date.now(), result: look() };
  return last.result;
}
