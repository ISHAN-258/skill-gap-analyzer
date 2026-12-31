import "server-only";
import { z } from "zod";
import { Say } from "@/actions/shared";
import { aiRead, type AiProblem } from "./ai";
import type { T } from "./i18n";
import { markResume, type Report } from "./resume";

export type Sent = { text: string; fileName: string; ai: boolean };
export type Examined = { report: Report; aiProblem: AiProblem | null };

export function checkSent(input: Sent, t: T): Sent {
  const sent = z.object({ text: z.string().max(60_000), fileName: z.string().max(300), ai: z.boolean() }).parse(input);
  if ((sent.text.match(/[A-Za-z]{2,}/g)?.length ?? 0) < 20) {
    throw new Say(t("Very little text could be read. Try the PDF, a clearer photo, or add skills by hand.", "बहुत कम टेक्स्ट पढ़ा गया। PDF या साफ़ फ़ोटो दें, या स्किल खुद जोड़ें।"));
  }
  return sent;
}

/** Markdown in, report out. The marks come from fixed rules; Gemini adds missed skills and written advice. */
export async function examine(markdown: string, ai: boolean, t: T, allowed: () => Promise<boolean>): Promise<Examined> {
  const answer = !ai ? null : await allowed() ? await aiRead(markdown, t("English", "Hindi")) : { problem: "limit" as const };
  const data = answer && "data" in answer ? answer.data : null;
  const report = markResume(markdown, data?.skills ?? []);
  if (data) report.ai = data.notes;
  return { report, aiProblem: answer && "problem" in answer ? answer.problem : null };
}
