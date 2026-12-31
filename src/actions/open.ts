"use server";
import { missingKeys } from "@/lib/env";
import { checkSent, examine, type Examined, type Sent } from "@/lib/examine";
import { clientIp, underLimit } from "@/lib/session";
import { run, tooMany } from "./shared";

/* Without Supabase there is nowhere shared to count, so each server counts for itself. */
const seen = new Map<string, { count: number; until: number }>();
function underLocalLimit(key: string, max: number, seconds: number) {
  const now = Date.now();
  if (seen.size > 5000) for (const [k, v] of seen) if (v.until < now) seen.delete(k);
  const old = seen.get(key);
  const row = old && old.until > now ? old : { count: 0, until: now + seconds * 1000 };
  row.count++;
  seen.set(key, row);
  return row.count <= max;
}
async function under(name: string, who: string, max: number, seconds: number) {
  if (!missingKeys().length) {
    // the open page must work even while the database is down or its tables are not made yet
    try { return await underLimit(name, who, max, seconds); } catch { console.error("Open limit: database not usable, counting locally"); }
  }
  return underLocalLimit(`${name}:${who}`, max, seconds);
}

/** Resume analysis for visitors without an account. Nothing is saved. */
export async function analyseOpen(input: Sent): Promise<{ error: string } | Examined> {
  return run(async (t) => {
    const { text, ai } = checkSent(input, t);
    const ip = await clientIp();
    if (!(await under("open-resume", ip, 20, 3600))) throw tooMany(t);
    // the second limit protects the owner's Gemini quota from all visitors together
    return examine(text, ai, t, async () => (await under("open-ai", ip, 10, 3600)) && (await under("open-ai-all", "all", 300, 86_400)));
  }, false);
}
