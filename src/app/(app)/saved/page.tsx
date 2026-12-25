import type { Metadata } from "next";
import Link from "next/link";
import { deleteAnalysis } from "@/actions/analysis";
import { ActionButton } from "@/components/form";
import { Empty, PageHead } from "@/components/ui";
import { showDate } from "@/lib/date";
import { getT } from "@/lib/prefs";
import { must, requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Saved analyses" };
type Row = { analysis_id: string; job_title: string; match_percent: number; ready_percent: number; created_at: string };
const SIZE = 20;

export default async function Saved({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const t = await getT();
  const { db, profile } = await requireUser();
  const page = Math.max(1, Math.min(500, Math.trunc(Number((await searchParams).page)) || 1));
  // one row more than a page, to know whether an older page exists
  const rows = (must(await db.from("analysis_results").select("analysis_id,job_title,match_percent,ready_percent,created_at")
    .order("created_at", { ascending: false }).range((page - 1) * SIZE, page * SIZE)) as Row[])
    .map((r) => ({ ...r, match_percent: Number(r.match_percent), ready_percent: Number(r.ready_percent) }));
  const shown = rows.slice(0, SIZE);
  if (!shown.length) return <><PageHead title={t("Saved analyses", "सेव नतीजे")} /><Empty title={t("Nothing saved here", "यहाँ कुछ सेव नहीं")} text={t("Each job you choose is saved here with its date.", "हर चुनी हुई जॉब तारीख के साथ यहाँ सेव होती है।")} href="/jobs" action={t("See jobs", "जॉब देखें")} /></>;
  const groups = new Map<string, Row[]>();
  for (const r of shown) groups.set(r.job_title, [...(groups.get(r.job_title) ?? []), r]);
  return (
    <>
      <PageHead title={t("Saved analyses", "सेव नतीजे")} text={t("Save a result after learning something new to see your progress.", "नया सीखने के बाद नतीजा सेव करें और प्रगति देखें।")} />
      <div className="space-y-5">{[...groups].map(([title, list]) => {
        const line = [...list].reverse();
        const first = line[0].match_percent, last = line[line.length - 1].match_percent;
        const x = (i: number) => 15 + (i * 370) / Math.max(1, line.length - 1);
        const y = (n: number) => 105 - n;
        return (
          <section key={title} className="card"><h2 className="break-words">{title}</h2>
            {line.length > 1 && <figure className="mt-3"><figcaption className="text-soft">{t("Match", "मिलान")}: {Math.round(first)}% → {Math.round(last)}% ({last >= first ? "+" : ""}{(last - first).toFixed(1)})</figcaption>
              <svg viewBox="0 0 400 115" className="mt-2 w-full max-w-xl" aria-hidden="true"><path d="M10 105H390" stroke="var(--line)" /><polyline fill="none" stroke="var(--brand)" strokeWidth="3" points={line.map((r, i) => `${x(i)},${y(r.match_percent)}`).join(" ")} />{line.map((r, i) => <circle key={r.analysis_id} cx={x(i)} cy={y(r.match_percent)} r="4" fill="var(--brand)" />)}</svg></figure>}
            <ul className="mt-3 divide-y divide-line">{list.map((r) => (
              <li key={r.analysis_id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2">
                <span className="grow"><b>{showDate(r.created_at)}</b>{r.analysis_id === profile.current_analysis && <span className="tag ml-2">{t("Current", "मौजूदा")}</span>}<span className="block text-soft">{t("Match", "मिलान")} {Math.round(r.match_percent)}%, {t("readiness", "तैयारी")} {Math.round(r.ready_percent)}%</span></span>
                <span className="flex gap-2"><Link className="btn-text" href={`/report/${r.analysis_id}`}>{t("Open", "खोलें")}</Link>
                <ActionButton className="btn-text" action={deleteAnalysis.bind(null, r.analysis_id)} label={`${t("Delete", "मिटाएँ")}: ${title}, ${showDate(r.created_at)}`} ask={t("Delete this result and its roadmap?", "यह नतीजा और उसका रोडमैप मिटाएँ?")}>{t("Delete", "मिटाएँ")}</ActionButton></span>
              </li>))}</ul>
          </section>
        );
      })}</div>
      {(page > 1 || rows.length > SIZE) && <nav className="mt-5 flex justify-between" aria-label={t("Pages", "पेज")}>{page > 1 ? <Link className="btn-quiet" href={`/saved?page=${page - 1}`}>{t("Newer", "नए")}</Link> : <span />}{rows.length > SIZE && <Link className="btn-quiet" href={`/saved?page=${page + 1}`}>{t("Older", "पुराने")}</Link>}</nav>}
    </>
  );
}
