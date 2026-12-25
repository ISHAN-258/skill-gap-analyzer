import type { Metadata } from "next";
import Link from "next/link";
import { GapView } from "@/components/gap-view";
import { RoadmapView, type Step } from "@/components/roadmap-view";
import { ROLE, ROLES } from "@/lib/data/roles";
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
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-8">
      <div><p className="tag">{t("Demo: made-up student, real calculation", "डेमो: काल्पनिक छात्र, असली गणना")}</p>
        <h1 className="mt-2">{role.name}</h1>
        <p className="text-soft">{t("Sample student with 6 skills, 2 hours a day and 16 weeks until placements.", "6 स्किल वाला नमूना छात्र, रोज़ 2 घंटे, प्लेसमेंट 16 हफ़्ते में।")}</p></div>
      <form className="card flex flex-wrap items-end gap-3" action="/demo">
        <label className="grow font-semibold">{t("Try another job", "दूसरी जॉब देखें")}
          <select className="field" name="role" defaultValue={role.id} key={role.id}>{ROLES.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
        <button className="btn">{t("Show", "दिखाएँ")}</button>
      </form>
      <GapView key={role.id} held={SAMPLE} needs={role.needs} pace="normal" />
      <h2 className="pt-4 text-2xl">{t("Roadmap", "रोडमैप")}</h2>
      <RoadmapView steps={steps} buildFirst={false} demo />
      <Link className="btn w-full" href="/signup">{t("Do this with your own skills", "अपने स्किल के साथ करें")}</Link>
    </div>
  );
}
