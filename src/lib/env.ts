import "server-only";

const get = (name: string) => process.env[name]?.trim() || "";

export function supabaseEnv() {
  return { url: get("SUPABASE_URL"), anon: get("SUPABASE_ANON_KEY"), service: get("SUPABASE_SERVICE_ROLE_KEY") };
}
/** Names of the keys that login needs and that are not set. */
export function missingKeys(): string[] {
  return ["SUPABASE_URL", "SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY"].filter((k) => !get(k));
}
export const aiKey = () => get("GEMINI_API_KEY");
export const aiModel = () => get("GEMINI_MODEL") || "gemini-3.5-flash-lite";
export const adzunaKeys = () => (get("ADZUNA_APP_ID") && get("ADZUNA_APP_KEY") ? { id: get("ADZUNA_APP_ID"), key: get("ADZUNA_APP_KEY") } : null);
export const githubToken = () => get("GITHUB_TOKEN");
export const cronSecret = () => get("CRON_SECRET");

/** Never taken from the request, so a fake Host header cannot change links in emails. */
export function siteUrl(): string {
  if (get("SITE_URL")) return get("SITE_URL").replace(/\/$/, "");
  const host = get("VERCEL_PROJECT_PRODUCTION_URL");
  return host ? `https://${host}` : "http://localhost:3000";
}
