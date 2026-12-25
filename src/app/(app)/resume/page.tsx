import type { Metadata } from "next";
import { linkGithub } from "@/actions/skills";
import { ActionForm } from "@/components/form";
import { categoryName, categoryRule, tipText } from "@/components/labels";
import { PageHead } from "@/components/ui";
import { aiKey } from "@/lib/env";
import { githubCode } from "@/lib/github";
import { getT } from "@/lib/prefs";
import type { Report } from "@/lib/resume";
import { getSkills, must, requireUser } from "@/lib/session";
import { SkillList } from "./skill-list";
import { Uploader } from "./uploader";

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
        {last && (
          <section className="card">
            <h2>{t("Resume score", "रिज़्यूमे अंक")}: {last.report.score}/100</h2>
            <p className="break-all text-soft">{last.file_name}</p>
            <ul className="mt-4 grid gap-x-8 gap-y-4 md:grid-cols-2">
              {last.report.categories.map((c) => (
                <li key={c.key}><div className="flex justify-between font-semibold"><span>{categoryName(t, c.key)}</span><span>{Number(((c.percent * c.weight) / 100).toFixed(1))}/{c.weight}</span></div>
                  <progress className="my-1" max={100} value={c.percent} aria-label={`${categoryName(t, c.key)}: ${c.percent}%`} /><p className="text-soft">{categoryRule(t, c.key)}</p></li>
              ))}
            </ul>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div><h3 className="text-warn">{t("Improve", "सुधारें")}</h3>{last.report.tips.length ? <ul className="mt-1 list-disc pl-5">{last.report.tips.map((k) => <li key={k}>{tipText(t, k, false)}</li>)}</ul> : <p>{t("Nothing from our checks.", "हमारी जाँच में कुछ नहीं।")}</p>}</div>
              <div><h3 className="text-good">{t("Good", "अच्छा")}</h3>{last.report.strengths.length ? <ul className="mt-1 list-disc pl-5">{last.report.strengths.map((k) => <li key={k}>{tipText(t, k, true)}</li>)}</ul> : <p>{t("Nothing yet.", "अभी कुछ नहीं।")}</p>}</div>
            </div>
            {last.report.projects.length > 0 && <div className="mt-6"><h3>{t("From your projects", "आपके प्रोजेक्ट से")}</h3><ul className="mt-1 list-disc pl-5">{last.report.projects.map((p, i) => <li key={i} className="break-words">{p}</li>)}</ul></div>}
          </section>
        )}
        <section className="card">
          <h2>{t("Use GitHub as proof", "GitHub को सबूत बनाएँ")}</h2>
          <p className="text-soft">{t("Put this code in your GitHub bio so we know the account is yours. We read only public repositories.", "यह कोड अपने GitHub bio में डालें, ताकि पता चले कि खाता आपका है। हम सिर्फ़ public रिपॉज़िटरी देखते हैं।")}</p>
          <p className="mt-3"><code className="rounded-md bg-tint px-3 py-2 text-lg font-bold select-all">{githubCode(id)}</code></p>
          <ActionForm action={linkGithub} submit={t("Check my repositories", "मेरे रिपॉज़िटरी देखें")} className="mt-4 max-w-md" quiet>
            <label className="font-semibold">{t("GitHub username", "GitHub यूज़रनेम")}<input className="field" name="github" defaultValue={profile.github_user ?? ""} maxLength={39} autoCapitalize="none" autoComplete="off" required /></label>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
