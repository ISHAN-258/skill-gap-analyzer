import "server-only";
import { z } from "zod";
import { adzunaKeys } from "./env";

const Answer = z.object({
  count: z.number(),
  results: z.array(z.object({
    id: z.union([z.string(), z.number()]), title: z.string(), redirect_url: z.string().url(),
    company: z.object({ display_name: z.string().optional() }).optional(),
    location: z.object({ display_name: z.string().optional() }).optional(),
  })).default([]),
});
export type LiveJobs = { count: number; jobs: { id: string; title: string; company: string; place: string; url: string }[] };

/** Openings in India from Adzuna. Kept for a day, because the free plan allows few calls. */
export async function liveJobs(role: string): Promise<LiveJobs | null> {
  const keys = adzunaKeys();
  if (!keys) return null;
  try {
    const query = new URLSearchParams({ app_id: keys.id, app_key: keys.key, what: role.replace("/", " "), results_per_page: "8", "content-type": "application/json" });
    const res = await fetch(`https://api.adzuna.com/v1/api/jobs/in/search/1?${query}`, { signal: AbortSignal.timeout(8000), next: { revalidate: 86_400 } });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const data = Answer.parse(await res.json());
    const plain = (x = "") => x.replace(/<[^>]*>/g, "");
    return {
      count: data.count,
      jobs: data.results.filter((j) => j.redirect_url.startsWith("https://")).map((j) => ({
        id: String(j.id), title: plain(j.title), company: plain(j.company?.display_name), place: plain(j.location?.display_name), url: j.redirect_url,
      })),
    };
  } catch (e) {
    console.error("Job search failed:", e instanceof Error ? e.name : "unknown");
    return null;
  }
}
