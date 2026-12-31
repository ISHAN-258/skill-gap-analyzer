"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { aiFeedback } from "@/lib/ai";
import { aiKey } from "@/lib/env";
import { COMMON, INTERVIEW } from "@/lib/data/interview";
import { PASS_MARK, QUIZ } from "@/lib/data/quiz";
import { getPrefs } from "@/lib/prefs";
import { getSkills, must, requireUser, underLimit } from "@/lib/session";
import { adminDb } from "@/lib/supabase";
import { run, Say, tooMany } from "./shared";

export type QuizResult = { score: number; total: number; passed: boolean; wrong: number[] };

export async function submitQuiz(skill: string, answers: string[]): Promise<{ error: string } | QuizResult> {
  return run(async (t) => {
    const { db, id } = await requireUser();
    const questions = Object.hasOwn(QUIZ, String(skill)) ? QUIZ[skill] : null;
    const given = z.array(z.string().max(200)).length(questions?.length ?? 0).safeParse(answers);
    if (!questions || !given.success || given.data.includes("")) throw new Say(t("Answer every question first.", "पहले सभी सवालों के जवाब दें।"));
    if (!(await underLimit(`quiz-${skill}`, id, 3, 86_400))) throw new Say(t("Only 3 tries a day for each quiz. Study a little and come back tomorrow.", "हर क्विज़ रोज़ सिर्फ़ 3 बार। थोड़ा पढ़कर कल आइए।"));
    const wrong = questions.flatMap((q, i) => (q.right === given.data[i] ? [] : [i]));
    const score = questions.length - wrong.length;
    const passed = score >= PASS_MARK;
    must(await adminDb().from("quiz_attempts").insert({ user_id: id, skill_id: skill, score, passed }).select("attempt_id"));
    if (passed && !(await getSkills()).rows.some((r) => r.skill_id === skill)) {
      must(await db.from("user_skill").insert({ user_id: id, skill_id: skill, source: "manual", proficiency: "intermediate" }).select("skill_id"));
    }
    revalidatePath("/", "layout");
    return { score, total: questions.length, passed, wrong };
  });
}

/** AI feedback on a practice answer. The question comes from our list, never from the browser. */
export async function interviewFeedback(key: string, answer: string): Promise<{ error: string } | { good: string; improve: string }> {
  return run(async (t) => {
    const { id } = await requireUser();
    const common = /^common-(\d)$/.exec(String(key));
    const question = common ? COMMON[Number(common[1])] : Object.hasOwn(INTERVIEW, String(key)) ? INTERVIEW[key] : undefined;
    const text = z.string().trim().min(20).max(3000).safeParse(answer);
    if (!question || !text.success) throw new Say(t("Write a longer answer first.", "पहले थोड़ा लंबा जवाब लिखें।"));
    if (!aiKey()) throw new Say(t("AI feedback is not set up on this site.", "इस साइट पर AI feedback सेट नहीं है।"));
    if (!(await underLimit("ai", id, 15, 86_400))) throw tooMany(t);
    const reply = await aiFeedback(question.q, text.data, (await getPrefs()).lang === "hi" ? "Hindi" : "English");
    if (!reply) throw new Say(t("AI feedback is not answering now. The checklist above still works.", "AI अभी जवाब नहीं दे रहा। ऊपर की सूची काम कर रही है।"));
    return reply;
  });
}
