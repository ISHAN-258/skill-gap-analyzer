import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { reuseAnalysis } from "@/actions/analysis";
import { ActionButton } from "@/components/form";
import { SkillTable } from "@/components/gap-view";
import { PageHead, Ring } from "@/components/ui";
import { SKILL } from "@/lib/data/skills";
import { showDate } from "@/lib/date";
import { orderGaps } from "@/lib/match";
import { getT } from "@/lib/prefs";
import { must, requireUser, type Analysis } from "@/lib/session";
import { PrintButton } from "./print";

export const metadata: Metadata = { title: "Report" };

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { db, profile } = await requireUser();
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const [row] = must(await db.from("analysis_results").select("*").eq("analysis_id", id.data)) as Analysis[];
  if (!row) notFound();
  const t = await getT();
  const advice = must(await db.from("recommendations").select("recommendation_id,rec_type,details").eq("analysis_id", row.analysis_id)) as { recommendation_id: string; rec_type: string; details: string }[];
  const gaps = orderGaps(row.gap_details.items);
  const list = (type: string) => <ul className="mt-2 list-disc pl-5">{advice.filter((a) => a.rec_type === type).map((a) => <li key={a.recommendation_id}>{a.details}</li>)}</ul>;
  return (
    <>
      <PageHead title={row.job_title} text={`${profile.full_name}, ${showDate(row.created_at)}`}>
        <PrintButton />
        <div><ActionButton action={reuseAnalysis.bind(null, row.analysis_id)}>{t("Use as my target", "इसे मेरी जॉब बनाएँ")}</ActionButton></div>
      </PageHead>
      <div className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2"><section className="card"><Ring value={Number(row.match_percent)} label={t("Skill match", "स्किल मिलान")} /></section><section className="card"><Ring value={Number(row.ready_percent)} label={t("Job readiness", "जॉब की तैयारी")} /></section></div>
        <section className="card"><h2>{t("Skills on that day", "उस दिन के स्किल")}</h2><SkillTable items={row.gap_details.items} /></section>
        {gaps.length > 0 && <section className="card"><h2>{t("Order to learn", "सीखने का क्रम")}</h2><ol className="mt-2 list-decimal space-y-1 pl-6">{gaps.map((g) => <li key={g.id}><b>{SKILL[g.id].name}</b>: {SKILL[g.id].learn}</li>)}</ol></section>}
        <section className="card grid gap-6 sm:grid-cols-2">
          <div><h2>{t("Suited jobs that day", "उस दिन मिलती जॉब")}</h2>{list("role")}</div>
          {gaps.length > 0 && <div><h2>{t("Projects to build", "बनाने लायक प्रोजेक्ट")}</h2>{list("improvement")}</div>}
        </section>
        <p className="text-soft">{t("Guidance from listed skills and hand-made job lists. It does not measure practical ability or promise a job.", "यह लिखे हुए स्किल और हाथ से बनी सूचियों पर आधारित सलाह है। यह असली काबिलियत नहीं नापती और नौकरी की गारंटी नहीं है।")}</p>
      </div>
    </>
  );
}
