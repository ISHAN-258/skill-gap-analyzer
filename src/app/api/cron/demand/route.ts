import { timingSafeEqual } from "node:crypto";
import { ROLES } from "@/lib/data/roles";
import { adzunaKeys, cronSecret, missingKeys } from "@/lib/env";
import { liveJobs } from "@/lib/jobs";
import { adminDb } from "@/lib/supabase";

export const maxDuration = 60;

/** Vercel calls this once a week (vercel.json) to note how many openings each role has. */
export async function GET(request: Request) {
  const sent = Buffer.from(request.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${cronSecret()}`);
  if (!cronSecret() || sent.length !== want.length || !timingSafeEqual(sent, want)) return Response.json({ error: "Not allowed" }, { status: 401 });
  if (missingKeys().length || !adzunaKeys()) return Response.json({ saved: 0, note: "Keys are not set" });
  const day = new Date().toISOString().slice(0, 10);
  const found = await Promise.all(ROLES.map(async (role) => ({ role, live: await liveJobs(role.name) })));
  const rows = found.flatMap(({ role, live }) => (live ? [{ role_id: role.id, day, openings: live.count }] : []));
  if (rows.length) {
    const { error } = await adminDb().from("role_demand").upsert(rows, { onConflict: "role_id,day" });
    if (error) return Response.json({ error: "Not saved" }, { status: 503 });
  }
  return Response.json({ saved: rows.length });
}
