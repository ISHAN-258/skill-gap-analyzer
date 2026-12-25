import type { Metadata } from "next";
import { PageHead } from "@/components/ui";
import { COMMON, INTERVIEW } from "@/lib/data/interview";
import { SKILL } from "@/lib/data/skills";
import { aiKey } from "@/lib/env";
import { getT } from "@/lib/prefs";
import { getCurrentAnalysis, getSkills } from "@/lib/session";
import { Interview } from "./interview";

export const metadata: Metadata = { title: "Interview practice" };

export default async function InterviewPage() {
  const t = await getT();
  const [{ held }, current] = await Promise.all([getSkills(), getCurrentAnalysis()]);
  const ids = (current?.requirements.map((r) => r.id) ?? held.map((h) => h.id)).filter((id) => INTERVIEW[id]);
  const questions = [
    ...COMMON.map((q, i) => ({ ...q, key: `common-${i}`, topic: t("Common", "आम सवाल") })),
    ...ids.map((id) => ({ ...INTERVIEW[id], key: id, topic: SKILL[id].name })),
  ];
  return (
    <>
      <PageHead title={t("Interview practice", "इंटरव्यू अभ्यास")} text={current ? `${current.job_title}. ${t("Answers are not saved.", "जवाब सेव नहीं होते।")}` : t("Choose a job to get questions for it. Answers are not saved.", "जॉब चुनने पर उसके सवाल मिलेंगे। जवाब सेव नहीं होते।")} />
      <Interview questions={questions} ai={Boolean(aiKey())} />
    </>
  );
}
