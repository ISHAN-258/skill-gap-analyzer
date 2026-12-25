import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { startRole } from "@/actions/analysis";
import { ActionForm } from "@/components/form";
import { SkillTable } from "@/components/gap-view";
import { PageHead } from "@/components/ui";
import { ROLE } from "@/lib/data/roles";
import { adzunaKeys } from "@/lib/env";
import { liveJobs } from "@/lib/jobs";
import { analyse } from "@/lib/match";
import { getT } from "@/lib/prefs";
import { getSkills, must, requireUser } from "@/lib/session";

type Props = { params: Promise<{ role: string }> };
async function find({ params }: Props) {
  const { role } = await params;
  return Object.hasOwn(ROLE, role) ? ROLE[role] : null;
}
export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await find(props))?.name ?? "Job" };
}

export default async function Job(props: Props) {
  const { db } = await requireUser();
  const role = await find(props);
  if (!role) notFound();
  const t = await getT();
  const [{ held }, live, demand] = await Promise.all([
    getSkills(), liveJobs(role.name), db.from("role_demand").select("day,openings").eq("role_id", role.id).order("day", { ascending: false }).limit(26),
  ]);
  const history = (must(demand) as { day: string; openings: number }[]).reverse();
  const top = Math.max(1, ...history.map((h) => h.openings));
  const change = history.length > 1 ? Math.round(((history[history.length - 1].openings - history[0].openings) / Math.max(1, history[0].openings)) * 100) : 0;
  const result = analyse(held, role.needs);
  const why = !adzunaKeys() ? t("Not switched on. The site owner can add Adzuna keys.", "चालू नहीं है। साइट का मालिक Adzuna की key डाल सकता है।")
    : live ? t("No openings were found today.", "आज कोई जॉब नहीं मिली।") : t("The job service is not answering now.", "जॉब सर्विस अभी जवाब नहीं दे रही।");
  return (
    <>
      <PageHead title={role.name} text={role.about} />
      <div className="space-y-5">
        <section className="card">
          <h2>{t("Skills needed", "ज़रूरी स्किल")}{held.length > 0 && `: ${Math.round(result.match)}% ${t("match", "मिलान")}`}</h2>
          <SkillTable items={result.items} />
          <ActionForm action={startRole} submit={t("Make this my target job", "इसे मेरी जॉब बनाएँ")}><input type="hidden" name="role" value={role.id} /></ActionForm>
        </section>
        <section className="card">
          <h2>{t("Certificates to look at", "काम के सर्टिफ़िकेट")}</h2>
          <ul className="mt-2 list-disc pl-5">{role.certs.map((c) => <li key={c.name}><a className="link" href={c.url} target="_blank" rel="noopener noreferrer">{c.name}</a></li>)}</ul>
          <p className="mt-2 text-soft">{t("Check price and current version on the official site.", "कीमत और नया संस्करण आधिकारिक साइट पर देखें।")}</p>
        </section>
        <section className="card">
          <h2>{t("Live openings in India", "भारत में खुली जॉब")}{live && `: ${live.count.toLocaleString("en-IN")}`}</h2>
          {live?.jobs.length ? <>
            <ul className="mt-2 divide-y divide-line">{live.jobs.map((j) => <li key={j.id} className="py-3"><a className="link" href={j.url} target="_blank" rel="noopener noreferrer nofollow">{j.title}</a><p className="text-soft">{[j.company, j.place].filter(Boolean).join(", ")}</p></li>)}</ul>
            <p className="mt-2 text-soft"><a className="link" href="https://www.adzuna.in/" target="_blank" rel="noopener noreferrer">Jobs by Adzuna</a>. {t("Updated once a day.", "रोज़ एक बार अपडेट।")}</p>
          </> : <p className="mt-2 text-soft">{why}</p>}
          {history.length > 1 ? (
            <figure className="mt-5"><figcaption className="font-semibold">{t("Openings by week", "हर हफ़्ते की जॉब")}: {change > 0 ? "+" : ""}{change}%</figcaption>
              <svg viewBox={`0 0 ${history.length * 12} 60`} className="mt-2 h-24 w-full" preserveAspectRatio="none" role="img" aria-label={history.map((h) => `${h.day}: ${h.openings}`).join(", ")}>{history.map((h, i) => <rect key={h.day} x={i * 12 + 1} width="10" y={60 - (h.openings / top) * 60} height={(h.openings / top) * 60} fill="var(--brand)" />)}</svg>
              <p className="flex justify-between text-soft"><span>{history[0].day}</span><span>{history[history.length - 1].day}</span></p></figure>
          ) : live && <p className="mt-3 text-soft">{t("The trend appears after two weekly counts.", "रुझान दो हफ़्तों की गिनती के बाद दिखेगा।")}</p>}
        </section>
      </div>
    </>
  );
}
