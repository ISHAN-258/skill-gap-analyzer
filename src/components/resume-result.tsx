"use client";
import type { ReactNode } from "react";
import { SKILL } from "@/lib/data/skills";
import type { Report } from "@/lib/resume";
import { Icon, type IconName } from "./icon";
import { categoryName, categoryRule, tipText } from "./labels";
import { useT } from "./lang";
import { Ring, Tags } from "./ui";

function Panel({ icon, title, color, list, empty }: { icon: IconName; title: string; color: string; list: string[]; empty: string }) {
  return (
    <section className="part">
      <h2 className={`flex items-center gap-2 ${color}`}><Icon name={icon} />{title}</h2>
      {list.length ? <ul className="mt-3 list-disc space-y-1.5 pl-5">{list.map((x) => <li key={x} className="break-words">{x}</li>)}</ul> : <p className="mt-3 text-soft">{empty}</p>}
    </section>
  );
}

/** The resume analysis screen of the report. */
export function ResumeResult({ report, fileName, skills, children }: { report: Report; fileName: string; skills?: ReactNode; children?: ReactNode }) {
  const t = useT();
  const { ai } = report;
  const projects = ai?.projects.length ? ai.projects : report.projects;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0"><h2 className="text-2xl font-extrabold sm:text-3xl">{t("Resume analysis", "रिज़्यूमे की जाँच")}</h2><p className="break-all text-soft">{fileName}</p></div>
        <div className="no-print flex flex-wrap gap-2"><button className="btn-quiet" onClick={() => print()}><Icon name="down" />{t("Download report", "रिपोर्ट डाउनलोड करें")}</button>{children}</div>
      </div>
      <div className="grid gap-5 md:grid-cols-[18rem_1fr]">
        <section className="part flex flex-col justify-center text-center">
          <h3 className="text-lg">{t("Resume score", "रिज़्यूमे अंक")}: {report.score}/100</h3>
          <div className="mt-3"><Ring value={report.score} unit="" label={`${report.score}/100`} /></div>
          <p className="mt-3 text-soft">{t("From the fixed rules shown here. Gemini can only add skills that it finds.", "यहाँ दिखाए तय नियमों से। Gemini सिर्फ़ मिले हुए स्किल जोड़ सकता है।")}</p>
        </section>
        <section className="part">
          <h3 className="text-xl">{t("Category scores", "हर हिस्से के अंक")}</h3>
          <ul className="mt-3 space-y-3.5">{report.categories.map((c) => (
            <li key={c.key}><div className="flex justify-between font-semibold"><span>{categoryName(t, c.key)}</span><span>{c.percent}%</span></div>
              <progress className="my-1" max={100} value={c.percent} aria-label={`${categoryName(t, c.key)}: ${c.percent}%`} />
              <p className="leading-snug text-soft">{categoryRule(t, c.key)}. {t(`Counts for ${c.weight} of 100.`, `100 में से ${c.weight} अंक।`)}</p></li>
          ))}</ul>
        </section>
      </div>
      {ai?.summary && <section className="part"><h2 className="flex items-center gap-2 text-brand-ink"><Icon name="spark" />{t("What Gemini read", "Gemini ने क्या पढ़ा")}</h2><p className="mt-2">{ai.summary}</p></section>}
      <div className="grid gap-5 lg:grid-cols-3">
        <Panel icon="check" color="text-good" title={t("Strengths", "अच्छी बातें")} list={[...new Set([...report.strengths.map((k) => tipText(t, k, true)), ...(ai?.strengths ?? [])])]} empty={t("Nothing yet.", "अभी कुछ नहीं।")} />
        <Panel icon="chart" color="text-warn" title={t("Areas for improvement", "क्या सुधारें")} list={report.tips.map((k) => tipText(t, k, false))} empty={t("Nothing from our checks.", "हमारी जाँच में कुछ नहीं।")} />
        <Panel icon="spark" color="text-brand-ink" title={t("AI suggestions", "AI के सुझाव")} list={ai?.suggestions ?? []} empty={t("Gemini was not used for this resume.", "इस रिज़्यूमे में Gemini नहीं लिया गया।")} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="part"><h2>{t("Technical skills", "तकनीकी स्किल")} ({report.skills.length})</h2>
          <div className="mt-3">{skills ?? <Tags list={report.skills.map((s) => SKILL[s.id].name)} />}</div>
          {ai && ai.otherSkills.length > 0 && <p className="mt-3 text-soft">{t("Also named, but not in our skill list:", "ये भी लिखे हैं, पर हमारी सूची में नहीं:")} {ai.otherSkills.join(", ")}</p>}</section>
        <Panel icon="gap" color="" title={t("Projects", "प्रोजेक्ट")} list={projects} empty={t("No project section was found.", "प्रोजेक्ट का भाग नहीं मिला।")} />
      </div>
      {ai && (ai.experience.length > 0 || ai.education.length > 0 || ai.certifications.length > 0) && (
        <div className="grid gap-5 lg:grid-cols-3">
          <Panel icon="jobs" color="" title={t("Experience", "अनुभव")} list={ai.experience} empty={t("None found.", "नहीं मिला।")} />
          <Panel icon="education" color="" title={t("Education", "शिक्षा")} list={ai.education} empty={t("None found.", "नहीं मिला।")} />
          <Panel icon="saved" color="" title={t("Certificates", "सर्टिफ़िकेट")} list={ai.certifications} empty={t("None found.", "नहीं मिला।")} />
        </div>
      )}
    </div>
  );
}
