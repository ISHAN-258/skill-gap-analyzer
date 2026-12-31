import "server-only";

// quotes and spaces often come along when a value is pasted
const get = (name: string) => (process.env[name] ?? "").trim().replace(/^(["'])(.*)\1$/, "$2").trim();
/** The first name is the one in the README. The others are what Supabase and Google call the same key. */
const NAMES = {
  SUPABASE_URL: ["SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL"],
  SUPABASE_ANON_KEY: ["SUPABASE_ANON_KEY", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_PUBLISHABLE_KEY", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY"],
  SUPABASE_SERVICE_ROLE_KEY: ["SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEY", "SUPABASE_SERVICE_KEY", "SUPABASE_SERVICE_ROLE"],
  GEMINI_API_KEY: ["GEMINI_API_KEY", "GOOGLE_API_KEY", "GOOGLE_GENERATIVE_AI_API_KEY", "GOOGLE_GEMINI_API_KEY", "GEMINI_KEY"],
} as const;
const find = (key: keyof typeof NAMES) => NAMES[key].map(get).find(Boolean) ?? "";

export function supabaseEnv() {
  // people also paste the API address, which ends in /rest/v1/
  const url = find("SUPABASE_URL").replace(/\/(rest|auth)\/v1\/?$/, "").replace(/\/+$/, "");
  return { url, anon: find("SUPABASE_ANON_KEY"), service: find("SUPABASE_SERVICE_ROLE_KEY") };
}
/** Names of the keys that login needs and that are not set. */
export function missingKeys(): string[] {
  return (["SUPABASE_URL", "SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY"] as const).filter((k) => !find(k));
}
export const aiKey = () => find("GEMINI_API_KEY");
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
