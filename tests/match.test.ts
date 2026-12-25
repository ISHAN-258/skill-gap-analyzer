import { describe, expect, it } from "vitest";
import { SKILL, SKILLS } from "@/lib/data/skills";
import { ROLES } from "@/lib/data/roles";
import { QUIZ } from "@/lib/data/quiz";
import { INTERVIEW } from "@/lib/data/interview";
import { analyse, countSkills, normalise, orderGaps, plan, readJobDescription, recommend, simulate, type Held } from "@/lib/match";

const held = (...ids: string[]): Held[] => ids.map((id) => ({ id, proof: "claimed" }));
const needs = (...ids: string[]) => ids.map((id) => ({ id, weight: 1 }));

describe("reference data", () => {
  it("has no broken links between skills, roles, quiz and interview", () => {
    const ids = SKILLS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of SKILLS) for (const x of [...s.prereqs, ...s.related]) expect(SKILL[x], `${s.id} -> ${x}`).toBeTruthy();
    for (const r of ROLES) {
      expect(new Set(r.needs.map((n) => n.id)).size).toBe(r.needs.length);
      for (const n of r.needs) expect(SKILL[n.id], `${r.id} -> ${n.id}`).toBeTruthy();
    }
    expect(Object.keys(QUIZ).sort()).toEqual([...ids].sort());
    expect(Object.keys(INTERVIEW).sort()).toEqual([...ids].sort());
  });
  it("has five complete questions per skill", () => {
    for (const [id, list] of Object.entries(QUIZ)) {
      expect(list.length, id).toBe(5);
      for (const q of list) {
        expect(q.options.length, `${id}: ${q.q}`).toBe(4);
        expect(new Set(q.options).size, `${id}: ${q.q}`).toBe(4);
      }
    }
  });
});

describe("match percentage, table 7.4 of the report", () => {
  // needed skills chosen so that the "partial" one is related and the rest are not
  it.each([
    [held(), needs("html", "git", "excel", "figma", "linux"), 0],
    [held("html", "git", "excel", "figma", "linux"), needs("html", "git", "excel", "figma", "linux"), 100],
    [held("html", "git"), needs("html", "git", "excel", "figma", "linux"), 40],
    [held("html", "git", "mysql"), needs("html", "git", "sql", "figma", "linux"), 50],
    [held("html", "git", "figma", "mysql"), needs("html", "git", "figma", "sql", "linux", "ux", "content", "statistics"), 43.75],
    [held("mysql", "tailwind"), needs("sql", "css", "figma", "linux"), 25],
  ])("case %#", (have, want, percent) => expect(analyse(have, want).match).toBe(percent));

  it("ignores extra skills, order and an empty role", () => {
    const a = analyse(held("html", "git"), needs("html", "excel")).match;
    expect(analyse(held("figma", "git", "html"), needs("excel", "html")).match).toBe(a);
    expect(analyse(held("html"), []).match).toBe(0);
  });
  it("treats a declared beginner as partial until the quiz is passed", () => {
    expect(analyse([{ id: "git", proof: "project", level: "beginner" }], needs("git")).match).toBe(50);
    expect(analyse([{ id: "git", proof: "quiz", level: "beginner" }], needs("git"))).toMatchObject({ match: 100, ready: 100 });
  });
  it("raises readiness with proof, never above the match", () => {
    const ready = (["claimed", "project", "quiz"] as const).map((proof) => analyse([{ id: "git", proof }], needs("git")).ready);
    expect(ready).toEqual([60, 80, 100]);
  });
});

describe("names", () => {
  it("maps synonyms and letter case to one skill", () => {
    for (const n of ["JS", "javascript", " JavaScript ", "ES6"]) expect(normalise(n)).toBe("javascript");
    expect(normalise("RESTful services")).toBe("restapi");
    expect(normalise("<script>alert(1)</script>")).toBeNull();
  });
  it("does not confuse similar words in text", () => {
    expect([...countSkills("JavaScript").keys()]).toEqual(["javascript"]);
    expect([...countSkills("github.com/asha, I express interest in testing times").keys()]).toEqual([]);
    expect([...countSkills("C++, Next.js and CI/CD").keys()].sort()).toEqual(["cicd", "cpp", "nextjs"]);
  });
});

describe("planning", () => {
  it("puts prerequisites first", () => {
    const order = orderGaps(analyse([], ROLES.find((r) => r.id === "ai-ml")!.needs).items).map((i) => i.id);
    expect(order.indexOf("statistics")).toBeLessThan(order.indexOf("ml"));
    expect(order.indexOf("ml")).toBeLessThan(order.indexOf("dl"));
  });
  it("keeps to the deadline and never plans a skill whose prerequisite is left out", () => {
    const gaps = orderGaps(analyse([], ROLES.find((r) => r.id === "full-stack")!.needs).items);
    const steps = plan(gaps, 2, "normal", 8);
    const planned = steps.filter((s) => s.fits);
    expect(planned.reduce((n, s) => n + s.hours, 0)).toBeLessThanOrEqual(8 * 12);
    expect(Math.max(...planned.map((s) => s.to))).toBeLessThanOrEqual(8);
    const out = new Set(steps.filter((s) => !s.fits).map((s) => s.id));
    for (const s of planned) for (const p of SKILL[s.id].prereqs) expect(out.has(p)).toBe(false);
    expect(plan(gaps, 2, "normal", null).every((s) => s.fits)).toBe(true);
  });
  it("sorts the simulator by gain for time", () => {
    const list = simulate(held("html"), ROLES.find((r) => r.id === "frontend")!.needs);
    expect(list.map((x) => x.perTenHours)).toEqual(list.map((x) => x.perTenHours).sort((a, b) => b - a));
    expect(list.every((x) => x.gain > 0)).toBe(true);
  });
  it("suggests data roles for data skills", () => {
    expect(recommend(held("python", "sql", "excel", "dataanalysis")).slice(0, 3).map((r) => r.role.id)).toContain("data-analyst");
  });
});

describe("job description", () => {
  it("weighs skills by the words around them", () => {
    const got = Object.fromEntries(readJobDescription(
      "Backend intern\nMust know Python and SQL.\nWork with REST APIs.\nNice to have:\n- Docker\n- AWS").map((r) => [r.id, r.weight]));
    expect(got).toEqual({ python: 3, sql: 3, restapi: 2, docker: 1, cloud: 1 });
  });
  it("returns nothing for unrelated text", () => expect(readJobDescription("We sell fresh mangoes.")).toEqual([]));
});
