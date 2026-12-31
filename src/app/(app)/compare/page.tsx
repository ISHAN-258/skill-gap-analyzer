import type { Metadata } from "next";
import Link from "next/link";
import { statusName } from "@/components/labels";
import { Empty, PageHead } from "@/components/ui";
import { ROLE, ROLES } from "@/lib/data/roles";
import { SKILL } from "@/lib/data/skills";
import { analyse, learnHours, recommend } from "@/lib/match";
import { getT } from "@/lib/prefs";
import { getSkills, requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Compare jobs" };
const COLOR = { matched: "text-good", partial: "text-warn", missing: "text-bad" };

export default async function Compare({ searchParams }: { searchParams: Promise<{ r?: string | string[] }> }) {
  const t = await getT();
  const { profile } = await requireUser();
  const { held } = await getSkills();
  if (!held.length) return <><PageHead title={t("Compare jobs", "जॉब तुलना")} /><Empty title={t("Add your skills first", "पहले स्किल जोड़ें")} text={t("Then you can compare up to 3 jobs.", "फिर 3 जॉब तक की तुलना कर सकते हैं।")} href="/resume" action={t("Add my skills", "मेरे स्किल जोड़ें")} /></>;
  const asked = [...new Set([(await searchParams).r ?? []].flat())].filter((id) => Object.hasOwn(ROLE, id)).slice(0, 3);
  const ids = asked.length ? asked : recommend(held).slice(0, 2).map((r) => r.role.id);
  const results = ids.map((id) => ({ role: ROLE[id], ...analyse(held, ROLE[id].needs) }));
  const skills = [...new Set(results.flatMap((r) => r.items.map((i) => i.id)))];
  const hours = (r: (typeof results)[number]) => r.items.filter((i) => i.status !== "matched").reduce((n, i) => n + learnHours(i, profile.pace), 0);
  return (
    <>
      <PageHead title={t("Compare jobs", "जॉब तुलना")} text={t("Which job is closest to the skills you have?", "आपके स्किल के सबसे पास कौन-सी जॉब है?")} />
      <form action="/compare" className="part grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
        {[0, 1, 2].map((i) => (
          <label key={`${i}-${ids[i]}`} className="font-semibold">{t("Job", "जॉब")} {i + 1}
            <select className="field" name="r" defaultValue={ids[i] ?? ""}>{i > 0 && <option value="">{t("None", "कोई नहीं")}</option>}{ROLES.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
        ))}
        <button className="btn">{t("Compare these jobs", "इन जॉब की तुलना करें")}</button>
      </form>
      <p className="mt-5 text-soft">{t("A dash means that job does not need the skill.", "डैश मतलब उस जॉब को यह स्किल नहीं चाहिए।")}</p>
      <div className="part mt-2 overflow-x-auto" tabIndex={0} role="region" aria-label={t("Comparison table", "तुलना तालिका")}>
        <table className="w-full text-left"><thead><tr><td />{results.map((r) => <th key={r.role.id} scope="col" className="px-1 py-2 align-top text-base sm:px-2"><Link className="link" href={`/jobs/${r.role.id}`}>{r.role.name}</Link></th>)}</tr></thead>
          <tbody>
            <tr className="border-t border-line font-bold"><th scope="row" className="py-2">{t("Match", "मिलान")}</th>{results.map((r) => <td key={r.role.id} className="px-1 py-2 text-base sm:px-2">{Math.round(r.match)}%</td>)}</tr>
            <tr className="border-t border-line"><th scope="row" className="py-2">{t("Readiness", "तैयारी")}</th>{results.map((r) => <td key={r.role.id} className="px-1 py-2 text-base sm:px-2">{Math.round(r.ready)}%</td>)}</tr>
            <tr className="border-t border-line"><th scope="row" className="py-2">{t("Study left", "बाकी पढ़ाई")}</th>{results.map((r) => <td key={r.role.id} className="px-1 py-2 text-base sm:px-2">{hours(r)} {t("hours", "घंटे")}</td>)}</tr>
            {skills.map((id) => (
              <tr key={id} className="border-t border-line"><th scope="row" className="py-2 text-base font-medium">{SKILL[id].name}</th>{results.map((r) => {
                const item = r.items.find((x) => x.id === id);
                return <td key={r.role.id} className={`px-1 py-2 text-base sm:px-2 ${item ? `font-semibold ${COLOR[item.status]}` : "text-soft"}`}>{item ? statusName(t, item.status) : <><span aria-hidden="true">–</span><span className="sr-only">{t("Not needed", "ज़रूरी नहीं")}</span></>}</td>;
              })}</tr>
            ))}
          </tbody></table>
      </div>
    </>
  );
}
