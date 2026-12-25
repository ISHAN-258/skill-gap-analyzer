import { randomInt } from "node:crypto";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/ui";
import { PASS_MARK, QUIZ } from "@/lib/data/quiz";
import { SKILL } from "@/lib/data/skills";
import { getT } from "@/lib/prefs";
import { requireUser } from "@/lib/session";
import { Quiz } from "./quiz";

type Props = { params: Promise<{ skill: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { skill } = await params;
  return { title: Object.hasOwn(SKILL, skill) ? `${SKILL[skill].name} quiz` : "Quiz" };
}

function shuffle<X>(list: X[]): X[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export default async function QuizPage({ params }: Props) {
  await requireUser();
  const { skill } = await params;
  if (!Object.hasOwn(QUIZ, skill)) notFound();
  const t = await getT();
  // only the question and mixed options are sent, never which one is right
  const questions = QUIZ[skill].map((q) => ({ q: q.q, options: shuffle(q.options) }));
  return (
    <>
      <PageHead title={`${SKILL[skill].name} ${t("quiz", "क्विज़")}`} text={t(`5 questions. ${PASS_MARK} right answers pass. 3 tries a day.`, `5 सवाल। ${PASS_MARK} सही पर पास। रोज़ 3 बार। सवाल अंग्रेज़ी में हैं।`)} />
      <Quiz skill={skill} questions={questions} url={SKILL[skill].url} />
    </>
  );
}
