import type { Metadata } from "next";
import { savePlan } from "@/actions/analysis";
import { ActionForm } from "@/components/form";
import { RoadmapView, type Step } from "@/components/roadmap-view";
import { Empty, PageHead } from "@/components/ui";
import { ROLE } from "@/lib/data/roles";
import { weeksUntil } from "@/lib/date";
import { analyse, plan, type Item } from "@/lib/match";
import { getT } from "@/lib/prefs";
import { getCurrentAnalysis, getSkills, must, requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Roadmap" };
type Row = { step_id: string; skill_id: string | null; guidance: string; done_at: string | null };

export default async function Roadmap() {
  const t = await getT();
  const { db, profile } = await requireUser();
  const [{ held }, current] = await Promise.all([getSkills(), getCurrentAnalysis()]);
  if (!current) return <><PageHead title={t("Roadmap", "रोडमैप")} /><Empty title={t("No roadmap yet", "अभी रोडमैप नहीं है")} text={t("Choose a job and a roadmap is made from your gaps.", "जॉब चुनें, आपकी कमियों से रोडमैप बन जाएगा।")} href="/jobs" action={t("See jobs", "जॉब देखें")} /></>;
  const rows = must(await db.from("roadmap_steps").select("step_id,skill_id,guidance,done_at").eq("analysis_id", current.analysis_id).order("sequence_no")) as Row[];
  const items = new Map(analyse(held, current.requirements).items.map((i) => [i.id, i]));
  const open = rows.map((r) => items.get(r.skill_id ?? "")).filter((i): i is Item => Boolean(i && i.status !== "matched"));
  const plans = new Map(plan(open, profile.hours_per_day, profile.pace, profile.deadline ? weeksUntil(profile.deadline) : null).map((p) => [p.id, p]));
  const steps: Step[] = rows.map((r) => (r.skill_id
    ? { key: r.step_id, id: r.skill_id, kind: "skill", done: items.get(r.skill_id)?.status === "matched", plan: plans.get(r.skill_id), weight: items.get(r.skill_id)?.weight }
    : { key: r.step_id, id: null, kind: r.guidance === "portfolio" ? "portfolio" : "interview", done: Boolean(r.done_at) }));
  const late = [...plans.values()].filter((p) => !p.fits).length;
  const certs = current.role_id ? ROLE[current.role_id]?.certs : null;
  return (
    <>
      <PageHead title={t("Roadmap", "रोडमैप")} text={current.job_title} />
      <div className="space-y-5">
        <details className="part" open={!profile.deadline}>
          <summary className="text-xl font-bold">{t("Your study plan", "आपका पढ़ाई का प्लान")}</summary>
          <ActionForm action={savePlan} submit={t("Update roadmap", "रोडमैप बदलें")} className="mt-3">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="font-semibold">{t("Deadline, such as placements", "तारीख, जैसे प्लेसमेंट")}<input className="field" type="date" name="deadline" defaultValue={profile.deadline ?? ""} /></label>
              <label className="font-semibold">{t("Hours a day, 6 days a week", "रोज़ के घंटे, हफ़्ते में 6 दिन")}<input className="field" type="number" name="hours_per_day" min="0.5" max="12" step="0.5" defaultValue={profile.hours_per_day} required /></label>
              <label className="font-semibold">{t("Learning speed", "सीखने की गति")}<select className="field" name="pace" defaultValue={profile.pace}><option value="slow">{t("Slow and steady", "आराम से")}</option><option value="normal">{t("Normal", "सामान्य")}</option><option value="fast">{t("Fast", "तेज़")}</option></select></label>
              <label className="font-semibold">{t("How you like to learn", "सीखने का तरीका")}<select className="field" name="style" defaultValue={profile.style}><option value="read">{t("Study first, then build", "पहले पढ़ना, फिर बनाना")}</option><option value="build">{t("Build first, study when stuck", "पहले बनाना, अटकने पर पढ़ना")}</option></select></label>
            </div>
          </ActionForm>
        </details>
        {late > 0 && <p role="status" className="part font-semibold text-warn">{t(`Skills that do not fit before your deadline: ${late}. Add daily hours, move the date, or focus on the ones that fit.`, `तारीख से पहले न हो पाने वाले स्किल: ${late}। घंटे बढ़ाएँ, तारीख बदलें, या जो हो सकते हैं उन पर ध्यान दें।`)}</p>}
        <RoadmapView steps={steps} buildFirst={profile.style === "build"} />
        {certs && <section className="part"><h2>{t("Certificates for this job", "इस जॉब के सर्टिफ़िकेट")}</h2><ul className="mt-2 list-disc pl-5">{certs.map((c) => <li key={c.name}><a className="link" href={c.url} target="_blank" rel="noopener noreferrer">{c.name}</a></li>)}</ul></section>}
        <p className="text-soft">{t("Hours are estimates. Ticking a skill adds it to your skills as \"only listed\"; its quiz proves it.", "घंटे अनुमान हैं। टिक करने पर स्किल \"सिर्फ़ लिखा है\" के रूप में जुड़ता है; क्विज़ उसे साबित करता है।")}</p>
      </div>
    </>
  );
}
