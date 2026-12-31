import type { Metadata } from "next";
import Link from "next/link";
import { GapView } from "@/components/gap-view";
import { RoadmapView, type Step } from "@/components/roadmap-view";
import { ROLE, ROLES } from "@/lib/data/roles";
import { missingKeys } from "@/lib/env";
import { analyse, orderGaps, plan, type Held } from "@/lib/match";
import { getT } from "@/lib/prefs";

export const metadata: Metadata = { title: "Demo" };

const SAMPLE: Held[] = [
  { id: "html", proof: "quiz" }, { id: "css", proof: "project" }, { id: "javascript", proof: "project" },
  { id: "python", proof: "claimed" }, { id: "mysql", proof: "project" }, { id: "git", proof: "claimed", level: "beginner" },
];

export default async function Demo({ searchParams }: { searchParams: Promise<{ role?: string | string[] }> }) {
  const t = await getT();
  const asked = String((await searchParams).role ?? "");
  const role = Object.hasOwn(ROLE, asked) ? ROLE[asked] : ROLE["full-stack"];
  const gaps = orderGaps(analyse(SAMPLE, role.needs).items);
  const steps: Step[] = plan(gaps, 2, "normal", 16).map((p) => ({ key: p.id, id: p.id, kind: "skill", done: false, plan: p }));
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <div><h1>{role.name}</h1>
        <p className="mt-1">{t("A made-up student with 6 skills, 2 hours a day and 16 weeks until placements. The calculation is real.", "6 स्किल वाला काल्पनिक छात्र, रोज़ 2 घंटे, प्लेसमेंट 16 हफ़्ते में। गणना असली है।")}</p></div>
      <form className="flex flex-wrap items-end gap-3" action="/demo">
        <label className="min-w-52 grow font-semibold">{t("Try another job", "दूसरी जॉब देखें")}
          <select className="field" name="role" defaultValue={role.id} key={role.id}>{ROLES.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
        <button className="btn-quiet">{t("Show this job", "यह जॉब दिखाएँ")}</button>
      </form>
      <GapView key={role.id} name={role.name} held={SAMPLE} needs={role.needs} pace="normal" />
      <h2 className="border-t-2 border-ink pt-4 text-4xl">{t("Roadmap", "रोडमैप")}</h2>
      <RoadmapView steps={steps} buildFirst={false} demo />
      {missingKeys().length === 0 && <Link className="btn" href="/signup">{t("Create account and add my resume", "खाता बनाएँ और रिज़्यूमे दें")}</Link>}
    </div>
  );
}
