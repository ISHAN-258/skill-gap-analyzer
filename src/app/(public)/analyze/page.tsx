import type { Metadata } from "next";
import { PageHead } from "@/components/ui";
import { aiKey, missingKeys } from "@/lib/env";
import { getT } from "@/lib/prefs";
import { OpenAnalysis } from "./open-analysis";

export const metadata: Metadata = { title: "Analyze my resume" };
export const maxDuration = 60; // Gemini can take a while

export default async function Analyze() {
  const t = await getT();
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
      <PageHead title={t("Analyze my resume", "मेरा रिज़्यूमे जाँचें")} text={t("Upload it, see your score and skills, then pick a job to see your gap and roadmap. No login, and nothing is saved.", "रिज़्यूमे दें, अंक और स्किल देखें, फिर जॉब चुनकर कमी और रोडमैप देखें। लॉग इन नहीं चाहिए और कुछ सेव नहीं होता।")} />
      <OpenAnalysis ai={Boolean(aiKey())} accounts={!missingKeys().length} />
    </div>
  );
}
