import "server-only";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseEnv } from "./env";

/** The browser never talks to Supabase, so its script never needs to read these cookies. */
export const cookieOptions: CookieOptions = {
  httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/",
};

export const timedFetch: typeof fetch = (input, init) =>
  fetch(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(10_000) });

/** Acts as the logged-in user, so row level security applies. */
export async function userDb() {
  const jar = await cookies();
  const { url, anon } = supabaseEnv();
  return createServerClient(url, anon, {
    cookieOptions,
    global: { fetch: timedFetch },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch {
          // pages cannot set cookies; src/proxy.ts refreshes the session instead
        }
      },
    },
  });
}

/** Skips row level security. Only for limits, quiz results, job demand and deleting an account. */
export function adminDb() {
  const { url, service } = supabaseEnv();
  return createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: timedFetch } });
}

/** Checks a password without touching the current session. */
export async function passwordIsRight(email: string, password: string) {
  const { url, anon } = supabaseEnv();
  const db = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: timedFetch } });
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (!error) await db.auth.signOut({ scope: "local" });
  return !error;
}
