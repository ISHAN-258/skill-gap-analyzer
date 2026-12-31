import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/components/icon";
import { Empty, PageHead } from "@/components/ui";
import { SKILL } from "@/lib/data/skills";
import { analyse, recommend, simulate } from "@/lib/match";
import { getT } from "@/lib/prefs";
import { getCurrentAnalysis, getSkills, must, requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const t = await getT();
  const { db, profile } = await requireUser();
  const [{ held }, current, resumes] = await Promise.all([
    getSkills(), getCurrentAnalysis(), db.from("resumes").select("score").order("uploaded_at", { ascending: false }).limit(1),
  ]);
  const resume = (must(resumes) as { score: number }[])[0];
  const now = current && analyse(held, current.requirements);
  const steps = current ? (must(await db.from("roadmap_steps").select("skill_id,done_at").eq("analysis_id", current.analysis_id)) as { skill_id: string | null; done_at: string | null }[]) : [];
  const have = new Set(now?.items.filter((i) => i.status === "matched").map((i) => i.id));
  const done = steps.filter((s) => (s.skill_id ? have.has(s.skill_id) : s.done_at)).length;
  const best = current ? simulate(held, current.requirements, profile.pace)[0] : undefined;
  const cards: [IconName, string, string, string][] = [
    ["resume", t("Resume score", "रिज़्यूमे अंक"), resume ? `${resume.score}/100` : t("Not added", "नहीं दिया"), "/resume"],
    ["jobs", t("Target job", "चुनी जॉब"), current?.job_title ?? t("Not chosen", "नहीं चुनी"), current ? "/gap" : "/jobs"],
    ["gap", t("Job readiness", "जॉब की तैयारी"), now ? `${Math.round(now.ready)}%` : t("No job yet", "जॉब चुनें"), "/gap"],
    ["chart", t("Learning progress", "सीखने की प्रगति"), steps.length ? `${Math.round((done / steps.length) * 100)}%` : "0%", "/roadmap"],
  ];
  return (
    <>
      <PageHead title={`${t("Hello", "नमस्ते")}, ${profile.full_name}`} text={t("Continue your learning journey.", "अपना सीखने का सफ़र आगे बढ़ाएँ।")} />
      <ul className="grid gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {cards.map(([icon, name, value, href]) => <li key={name}><Link href={href} className="part flex h-full items-start justify-between gap-3 hover:border-brand sm:p-5"><span className="min-w-0"><span className="block text-soft">{name}</span><b className="block text-xl leading-tight break-words">{value}</b></span><span className="chip"><Icon name={icon} /></span></Link></li>)}
      </ul>
      <div className="mt-5 space-y-5">
        {!held.length && <Empty title={t("Start with your skills", "अपने स्किल से शुरू करें")} text={t("Upload a resume or type your skills.", "रिज़्यूमे दें या स्किल लिखें।")} href="/resume" action={t("Add my skills", "मेरे स्किल जोड़ें")} />}
        {held.length > 0 && !current && <Empty title={t("Now choose a job", "अब जॉब चुनें")} text={t(`You have ${held.length} skills. Pick a job to see your gap.`, `आपके ${held.length} स्किल हैं। कमी देखने के लिए जॉब चुनें।`)} href="/jobs" action={t("See jobs", "जॉब देखें")} />}
        {held.length > 0 && best && (
          <section className="part">
            <h2>{t("Best next step", "अगला सबसे अच्छा कदम")}: {SKILL[best.id].name}</h2>
            <p className="text-soft">{t(`About ${best.hours} hours of study would raise your match by ${best.gain.toFixed(1)}%.`, `करीब ${best.hours} घंटे की पढ़ाई से मिलान ${best.gain.toFixed(1)}% बढ़ेगा।`)}</p>
            <Link className="btn mt-4" href="/roadmap">{t("Open roadmap", "रोडमैप खोलें")}</Link>
          </section>
        )}
        {held.length > 0 && (
          <section className="part">
            <h2>{t("Jobs that suit your skills", "आपके स्किल से मिलती जॉब")}</h2>
            <ul className="mt-2 divide-y divide-line">
              {recommend(held).slice(0, 4).map((r) => (
                <li key={r.role.id}><Link href={`/jobs/${r.role.id}`} className="grid gap-1 py-3 hover:underline">
                  <span className="flex justify-between gap-3 font-semibold"><span>{r.role.name}</span><span>{Math.round(r.match)}%</span></span>
                  <progress max={100} value={r.match} aria-label={`${r.role.name}: ${Math.round(r.match)}%`} />
                </Link></li>
              ))}
            </ul>
            <p className="mt-3 text-soft">{t("Suggestions only. They depend on the skills you listed.", "सिर्फ़ सुझाव हैं। आपके लिखे स्किल पर निर्भर हैं।")}</p>
          </section>
        )}
      </div>
    </>
  );
}
