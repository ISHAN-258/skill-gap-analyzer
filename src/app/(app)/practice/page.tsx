import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { SKILL, SKILLS } from "@/lib/data/skills";
import { getT } from "@/lib/prefs";
import { getCurrentAnalysis, getSkills } from "@/lib/session";

export const metadata: Metadata = { title: "Quiz and interview" };

export default async function Practice() {
  const t = await getT();
  const [{ held }, current] = await Promise.all([getSkills(), getCurrentAnalysis()]);
  const passed = new Set(held.filter((h) => h.proof === "quiz").map((h) => h.id));
  const first = [...new Set([...held.map((h) => h.id), ...(current?.requirements.map((r) => r.id) ?? [])])].filter((id) => SKILL[id]);
  const others = SKILLS.map((s) => s.id).filter((id) => !first.includes(id));
  const list = (ids: string[]) => (
    <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{ids.map((id) => (
      <li key={id}><Link href={`/practice/quiz/${id}`} className="flex min-h-12 items-center justify-between gap-2 rounded-lg border border-line px-3 font-medium hover:bg-tint">{SKILL[id].name}{passed.has(id) && <b className="text-good">{t("Passed", "पास")}</b>}</Link></li>))}</ul>
  );
  return (
    <>
      <PageHead title={t("Quiz and interview", "क्विज़ और इंटरव्यू")} text={t("A passed quiz turns a claim into proof and raises your job readiness.", "पास किया क्विज़ दावे को सबूत बनाता है और तैयारी बढ़ाता है।")} />
      <div className="space-y-5">
        <section className="card"><h2>{t("Interview practice", "इंटरव्यू अभ्यास")}</h2><p className="text-soft">{t("Write an answer and check what it covers.", "जवाब लिखें और देखें उसमें क्या-क्या आया।")}</p><Link className="btn mt-4" href="/practice/interview">{t("Start practice", "अभ्यास शुरू करें")}</Link></section>
        {first.length > 0 && <section className="card"><h2>{t("Quizzes for you", "आपके लिए क्विज़")}</h2>{list(first)}</section>}
        <section className="card"><h2>{first.length ? t("Other quizzes", "बाकी क्विज़") : t("Quizzes", "क्विज़")}</h2>{list(others)}</section>
      </div>
    </>
  );
}
