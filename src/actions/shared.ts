import "server-only";
import { unstable_rethrow } from "next/navigation";
import { missingKeys } from "@/lib/env";
import type { T } from "@/lib/i18n";
import { getT } from "@/lib/prefs";

export type State = { error?: string; ok?: string };

/** An error whose text is meant for the user. */
export class Say extends Error {}

/** Runs an action. Known problems become a message, unknown ones a general message without details. */
export async function run<R extends object>(work: (t: T) => Promise<R>, account = true): Promise<R | { error: string }> {
  const t = await getT();
  if (account && missingKeys().length) return { error: t("Accounts are not open on this site yet. You can still use the sample result page.", "इस साइट पर खाते अभी चालू नहीं हैं। नमूना नतीजे वाला पेज चलता है।") };
  try {
    return await work(t);
  } catch (e) {
    unstable_rethrow(e); // redirects work by throwing
    if (e instanceof Say) return { error: e.message };
    console.error("Action failed:", e instanceof Error ? e.message : "unknown");
    if (!account) return { error: t("Something went wrong on our side. Wait a minute and try again.", "हमारी तरफ़ कुछ गड़बड़ हुई। एक मिनट रुककर दोबारा करें।") };
    return { error: t("The database did not answer, so this was not saved. Wait a minute and press the button again.", "डेटाबेस ने जवाब नहीं दिया, इसलिए यह सेव नहीं हुआ। एक मिनट रुककर बटन दोबारा दबाएँ।") };
  }
}

export const tooMany = (t: T) => new Say(t("Too many tries. Please wait and try again.", "बहुत बार कोशिश हुई। थोड़ा रुककर दोबारा करें।"));
