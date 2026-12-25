import "server-only";
import { unstable_rethrow } from "next/navigation";
import { missingKeys } from "@/lib/env";
import type { T } from "@/lib/i18n";
import { getT } from "@/lib/prefs";

export type State = { error?: string; ok?: string };

/** An error whose text is meant for the user. */
export class Say extends Error {}

/** Runs an action. Known problems become a message, unknown ones a general message without details. */
export async function run<R extends object>(work: (t: T) => Promise<R>): Promise<R | { error: string }> {
  const t = await getT();
  if (missingKeys().length) return { error: t("Login is not set up on this site yet.", "इस साइट पर लॉग इन अभी सेट नहीं है।") };
  try {
    return await work(t);
  } catch (e) {
    unstable_rethrow(e); // redirects work by throwing
    if (e instanceof Say) return { error: e.message };
    console.error("Action failed:", e instanceof Error ? e.message : "unknown");
    return { error: t("Something went wrong. Nothing was lost, please try again.", "कुछ गड़बड़ हुई। कुछ खोया नहीं है, दोबारा कोशिश करें।") };
  }
}

export const tooMany = (t: T) => new Say(t("Too many tries. Please wait and try again.", "बहुत बार कोशिश हुई। थोड़ा रुककर दोबारा करें।"));
