import "server-only";
import { createHash } from "node:crypto";
import { z } from "zod";
import { githubToken } from "./env";
import { countSkills, normalise } from "./match";

/** The user puts this in the GitHub bio, which shows that the account is theirs. */
export const githubCode = (userId: string) => `sga-${createHash("sha256").update(`github:${userId}`).digest("hex").slice(0, 8)}`;

const Repos = z.array(z.object({
  fork: z.boolean(), size: z.number(), language: z.string().nullable(),
  topics: z.array(z.string()).default([]), description: z.string().nullable(),
}));

export async function checkGithub(name: string, code: string): Promise<{ problem: "missing" | "code" | "busy" } | { skills: string[]; repos: number }> {
  const get = (path: string) => fetch(`https://api.github.com/users/${encodeURIComponent(name)}${path}`, {
    headers: { Accept: "application/vnd.github+json", ...(githubToken() && { Authorization: `Bearer ${githubToken()}` }) },
    signal: AbortSignal.timeout(8000), cache: "no-store",
  });
  try {
    const user = await get("");
    if (user.status === 404) return { problem: "missing" };
    if (!user.ok) return { problem: "busy" };
    const bio = z.object({ bio: z.string().nullable() }).parse(await user.json()).bio ?? "";
    if (!bio.includes(code)) return { problem: "code" };
    const res = await get("/repos?per_page=100&sort=pushed");
    if (!res.ok) return { problem: "busy" };
    const own = Repos.parse(await res.json()).filter((r) => !r.fork && r.size > 0);
    const skills = new Set<string>();
    for (const r of own) {
      const names = [r.language ?? "", ...r.topics.map((t) => t.replaceAll("-", " "))];
      names.map(normalise).forEach((id) => id && skills.add(id));
      [...countSkills(r.description ?? "").keys()].forEach((id) => skills.add(id));
    }
    if (own.length) skills.add("git");
    return { skills: [...skills], repos: own.length };
  } catch {
    return { problem: "busy" };
  }
}
