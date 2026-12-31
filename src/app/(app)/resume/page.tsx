import type { Metadata } from "next";
import { linkGithub } from "@/actions/skills";
import { ActionForm } from "@/components/form";
import { ResumeResult } from "@/components/resume-result";
import { PageHead } from "@/components/ui";
import { Uploader } from "@/components/uploader";
import { aiKey } from "@/lib/env";
import { githubCode } from "@/lib/github";
import { getT } from "@/lib/prefs";
import type { Report } from "@/lib/resume";
import { getSkills, must, requireUser } from "@/lib/session";
import { SkillList } from "./skill-list";


export const maxDuration = 60; // Gemini can take a while
export const metadata: Metadata = { title: "Resume and skills" };

export default async function Resume() {
  const t = await getT();
  const { db, id, profile } = await requireUser();
  const [{ held }, rows] = await Promise.all([getSkills(), db.from("resumes").select("file_name,report").order("uploaded_at", { ascending: false }).limit(1)]);
  const last = (must(rows) as { file_name: string; report: Report }[])[0];
  return (
    <>
      <PageHead title={t("Resume and skills", "रिज़्यूमे और स्किल")} text={t("Upload a resume, or skip it and type your skills.", "रिज़्यूमे दें, या सीधे स्किल लिखें।")} />
      <div className="space-y-5">
        <Uploader ai={Boolean(aiKey())} />
        <SkillList held={held} />
        {last && <ResumeResult report={last.report} fileName={last.file_name} />}
        <section className="part">
          <h2>{t("Use GitHub as proof", "GitHub को सबूत बनाएँ")}</h2>
          <p className="text-soft">{t("Put this code in your GitHub bio so we know the account is yours. We read only public repositories.", "यह कोड अपने GitHub bio में डालें, ताकि पता चले कि खाता आपका है। हम सिर्फ़ public रिपॉज़िटरी देखते हैं।")}</p>
          <p className="mt-3"><code className="rounded-xl bg-tint px-3 py-2 text-lg font-bold select-all">{githubCode(id)}</code></p>
          <ActionForm action={linkGithub} submit={t("Check my repositories", "मेरे रिपॉज़िटरी देखें")} className="mt-4 max-w-md" quiet>
            <label className="font-semibold">{t("GitHub username", "GitHub यूज़रनेम")}<input className="field" name="github" defaultValue={profile.github_user ?? ""} maxLength={39} autoCapitalize="none" autoComplete="off" required /></label>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
