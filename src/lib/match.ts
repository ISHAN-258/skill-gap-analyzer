/** The matching method of the report (section 3.3.2), plus proof, simulator and planning. */
import { SKILL, SKILLS } from "./data/skills.ts";
import { ROLES, type Req } from "./data/roles.ts";

export type Evidence = "claimed" | "project";
export type Proof = Evidence | "quiz";
export type Level = "beginner" | "intermediate" | "advanced";
export type Held = { id: string; proof: Proof; level?: Level | null };
export type Status = "matched" | "partial" | "missing";
export type Item = { id: string; weight: number; status: Status; score: number; proof?: Proof; via?: string };
export type Result = { match: number; ready: number; items: Item[] };

/** How much a skill counts towards job readiness, by the proof behind it. */
export const PROOF_VALUE: Record<Proof, number> = { claimed: 0.6, project: 0.8, quiz: 1 };

const round2 = (n: number) => Math.round(n * 100) / 100;
const clean = (x: string) => x.toLowerCase().replace(/\s+/g, " ").trim();

const EXACT = new Map<string, string>();
for (const s of SKILLS) {
  for (const name of [s.id, s.name, ...s.aliases]) EXACT.set(clean(name.replace(/^=/, "")), s.id);
}

/** Turns a typed name into a skill id: "JS" and " javascript " are both "javascript". */
export function normalise(name: string): string | null {
  return EXACT.get(clean(name)) ?? null;
}

// c++ and next.js contain symbols, so \b is not enough
const FINDERS = SKILLS.map((s) => {
  const words = [s.name, ...s.aliases].filter((a) => !a.startsWith("=")).map((a) => clean(a).replace(/[.*+?^${}()|[\]\\/]/g, "\\$&").replace(/^js$/, "(?<!\\.)js")); // "js" is not inside "next.js"
  return { id: s.id, find: new RegExp(`(?<![a-z0-9+#])(?:${words.join("|")})(?![a-z0-9+#])`, "g") };
});

/** Counts each known skill in free text. */
export function countSkills(text: string): Map<string, number> {
  const low = clean(text);
  const found = new Map<string, number>();
  for (const { id, find } of FINDERS) {
    const n = low.match(find)?.length ?? 0;
    if (n) found.set(id, n);
  }
  return found;
}

export function analyse(held: Held[], needs: Req[]): Result {
  const have = new Map(held.map((h) => [h.id, h]));
  let total = 0, earned = 0, proven = 0;
  const items = needs.map(({ id, weight }): Item => {
    total += weight;
    const own = have.get(id);
    let item: Item;
    if (own) {
      // a declared beginner is "insufficient" until the quiz is passed
      const weak = own.level === "beginner" && own.proof !== "quiz";
      item = { id, weight, status: weak ? "partial" : "matched", score: weak ? 0.5 : 1, proof: own.proof };
    } else {
      const via = SKILL[id]?.related.find((r) => have.has(r));
      item = via
        ? { id, weight, status: "partial", score: 0.5, proof: have.get(via)!.proof, via }
        : { id, weight, status: "missing", score: 0 };
    }
    earned += weight * item.score;
    if (item.proof) proven += weight * item.score * PROOF_VALUE[item.proof];
    return item;
  });
  const percent = (n: number) => (total ? round2((n / total) * 100) : 0);
  return { match: percent(earned), ready: percent(proven), items };
}

/** Gaps by weight, with a prerequisite always before the skill that needs it. */
export function orderGaps(items: Item[]): Item[] {
  const gaps = items.filter((i) => i.status !== "matched").sort((a, b) => b.weight - a.weight);
  const byId = new Map(gaps.map((g) => [g.id, g]));
  const out: Item[] = [];
  const visit = (g: Item) => {
    if (!byId.delete(g.id)) return;
    for (const p of SKILL[g.id]?.prereqs ?? []) if (byId.has(p)) visit(byId.get(p)!);
    out.push(g);
  };
  gaps.forEach(visit);
  return out;
}

export function recommend(held: Held[]) {
  return ROLES.map((role) => ({ role, ...analyse(held, role.needs) })).sort((a, b) => b.match - a.match);
}

export function learnHours(item: Pick<Item, "id" | "status">, pace: Pace = "normal"): number {
  return Math.max(1, Math.round(SKILL[item.id].hours * (item.status === "partial" ? 0.5 : 1) * PACE[pace]));
}

export type Pace = "slow" | "normal" | "fast";
const PACE: Record<Pace, number> = { slow: 1.3, normal: 1, fast: 0.75 };

/** What each gap would add if learnt, best gain for the time first. */
export function simulate(held: Held[], needs: Req[], pace: Pace = "normal") {
  const now = analyse(held, needs);
  return orderGaps(now.items).map((gap) => {
    const next = analyse(withSkills(held, [gap.id]), needs);
    const hours = learnHours(gap, pace);
    const gain = round2(next.match - now.match);
    return { id: gap.id, hours, gain, perTenHours: round2((gain / hours) * 10) };
  }).sort((a, b) => b.perTenHours - a.perTenHours);
}

export function withSkills(held: Held[], ids: string[]): Held[] {
  return [
    ...held.filter((h) => !ids.includes(h.id)),
    ...ids.map((id) => ({ id, proof: held.find((h) => h.id === id)?.proof ?? ("claimed" as const) })),
  ];
}

export type PlanStep = { id: string; hours: number; from: number; to: number; fits: boolean };

/** Puts gaps on a calendar. Six study days a week. Weeks start at 1. */
export function plan(gaps: Pick<Item, "id" | "status">[], hoursPerDay: number, pace: Pace, weeks: number | null): PlanStep[] {
  const perWeek = Math.max(0.5, hoursPerDay) * 6;
  const left = new Set<string>();
  let used = 0;
  return gaps.map((gap) => {
    const hours = learnHours(gap, pace);
    const blocked = SKILL[gap.id].prereqs.some((p) => left.has(p));
    const fits = weeks === null || (!blocked && used + hours <= weeks * perWeek);
    if (!fits) {
      left.add(gap.id);
      return { id: gap.id, hours, from: 0, to: 0, fits };
    }
    const from = Math.floor(used / perWeek) + 1;
    used += hours;
    return { id: gap.id, hours, from, to: Math.max(from, Math.ceil(used / perWeek)), fits };
  });
}

const OPTIONAL = /nice to have|good to have|preferred|bonus|a plus|added advantage|desirable|optional/;
const COMPULSORY = /must|required|mandatory|strong|proficien|expert|essential|hands-on/;

/** Reads a pasted job description. The words around a skill decide its weight. */
export function readJobDescription(text: string): Req[] {
  const weights = new Map<string, number>();
  let section = 2;
  for (const raw of text.split(/\n|(?<=[.;!?])\s+/)) {
    const line = clean(raw);
    if (!line) continue;
    const found = countSkills(line);
    const said = OPTIONAL.test(line) ? 1 : COMPULSORY.test(line) ? 3 : 0;
    // a heading such as "Nice to have:" sets the weight of the lines below it
    if (line.length < 60 && !found.size && (said || /:$/.test(line))) section = said || 2;
    for (const id of found.keys()) weights.set(id, Math.max(weights.get(id) ?? 0, said || section));
  }
  return [...weights].map(([id, weight]) => ({ id, weight })).sort((a, b) => b.weight - a.weight);
}

/** Study hours for every gap together: the number on the milestone. */
export const hoursLeft = (items: Item[], pace: Pace = "normal") =>
  items.filter((i) => i.status !== "matched").reduce((n, i) => n + learnHours(i, pace), 0);
