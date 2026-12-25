import "server-only";
import { createHash } from "node:crypto";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Req } from "./data/roles";
import type { Evidence, Held, Item, Level, Pace } from "./match";
import { missingKeys } from "./env";
import { adminDb, userDb } from "./supabase";

export type Profile = {
  full_name: string; education: string | null; hours_per_day: number; pace: Pace; style: "read" | "build";
  deadline: string | null; github_user: string | null; current_analysis: string | null;
};
export type Analysis = {
  analysis_id: string; role_id: string | null; job_title: string; requirements: Req[];
  match_percent: number; ready_percent: number; created_at: string;
  gap_details: { items: Item[]; matched: string[]; partial: string[]; missing: string[] };
};
export type SkillRow = { skill_id: string; proficiency: Level | null; source: string; evidence: Evidence };

/** Throws when the database answers with an error, so a page never shows wrong "empty" data. */
export function must<R>(result: { data: R; error: { code?: string; message: string } | null }): NonNullable<R> {
  if (result.error) throw new Error(`Database: ${result.error.code ?? "unreachable"}`);
  return result.data as NonNullable<R>;
}

export const getUser = cache(async () => {
  if (missingKeys().length) return null;
  const db = await userDb();
  const { data, error } = await db.auth.getUser();
  if (error && (error.status === undefined || error.status >= 500) && error.name !== "AuthSessionMissingError") {
    throw new Error("Login service unreachable");
  }
  return data.user ? { id: data.user.id, email: data.user.email ?? "", db } : null;
});

/** Every private page and action starts here. */
export const requireUser = cache(async () => {
  const user = await getUser();
  if (!user) redirect("/login");
  const profile = must(await user.db.from("profiles").select("*").single()) as Profile;
  return { ...user, profile: { ...profile, hours_per_day: Number(profile.hours_per_day) } };
});

export const getSkills = cache(async () => {
  const { db } = await requireUser();
  const [skills, quiz] = await Promise.all([
    db.from("user_skill").select("skill_id,proficiency,source,evidence").order("skill_id"),
    db.from("quiz_attempts").select("skill_id").eq("passed", true),
  ]);
  const rows = must(skills) as SkillRow[];
  const passed = new Set((must(quiz) as { skill_id: string }[]).map((q) => q.skill_id));
  const held: Held[] = rows.map((r) => ({ id: r.skill_id, level: r.proficiency, proof: passed.has(r.skill_id) ? "quiz" : r.evidence }));
  return { rows, held };
});

export const getCurrentAnalysis = cache(async (): Promise<Analysis | null> => {
  const { db, profile } = await requireUser();
  if (!profile.current_analysis) return null;
  const rows = must(await db.from("analysis_results").select("*").eq("analysis_id", profile.current_analysis)) as Analysis[];
  return rows[0] ?? null;
});

export async function clientIp() {
  const h = await headers();
  // Vercel sets x-real-ip itself, so visitors cannot fake it there
  return (process.env.VERCEL && h.get("x-real-ip")) || "local";
}

/** True while the caller is under the limit. Who is hashed, so no emails or IPs are stored. */
export async function underLimit(name: string, who: string, max: number, seconds: number): Promise<boolean> {
  const key = `${name}:${createHash("sha256").update(who.toLowerCase()).digest("hex").slice(0, 32)}`;
  return must(await adminDb().rpc("hit_limit", { p_key: key, p_max: max, p_seconds: seconds }).then((r) => ({ ...r, data: { ok: r.data as boolean } }))).ok;
}
