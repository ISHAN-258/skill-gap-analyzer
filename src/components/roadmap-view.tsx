"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { setStep } from "@/actions/analysis";
import { SKILL } from "@/lib/data/skills";
import type { PlanStep } from "@/lib/match";
import { useT } from "./lang";

export type Step = { key: string; id: string | null; kind: "skill" | "portfolio" | "interview"; done: boolean; plan?: PlanStep };

function useWeeks() {
  const t = useT();
  return (p?: PlanStep) => (!p ? "" : !p.fits ? t("Does not fit before your deadline", "तारीख से पहले नहीं हो पाएगा") : p.from === p.to ? `${t("Week", "हफ़्ता")} ${p.from}` : `${t("Week", "हफ़्ता")} ${p.from}–${p.to}`);
}

function Row({ step, total, buildFirst, demo }: { step: Step; total: number | null; buildFirst: boolean; demo?: boolean }) {
  const t = useT();
  const weeks = useWeeks();
  const [busy, start] = useTransition();
  const [error, setError] = useState("");
  const skill = step.id ? SKILL[step.id] : null;
  const name = skill?.name ?? (step.kind === "portfolio" ? t("Portfolio project", "पोर्टफ़ोलियो प्रोजेक्ट") : t("Interview practice", "इंटरव्यू अभ्यास"));
  const parts = skill && [<p key="learn"><b>{t("Learn", "सीखें")}:</b> {skill.learn}. <a className="link" href={skill.url} target="_blank" rel="noopener noreferrer">{t("Open course or guide", "कोर्स या गाइड खोलें")}</a></p>, <p key="build"><b>{t("Build", "बनाएँ")}:</b> {skill.project}</p>];
  return (
    <li className="relative flex gap-4 py-4">
      {total === null ? <span className="w-13 shrink-0" /> : <span className="mini relative"><span>{total}</span></span>}
      {!demo && <input type="checkbox" className="mt-1 size-6 shrink-0 accent-brand" checked={step.done} disabled={busy} aria-label={`${name}: ${t("done", "पूरा")}`}
        onChange={(e) => { const done = e.target.checked; start(async () => setError((await setStep(step.key, done)).error ?? "")); }} />}
      <div className="min-w-0 grow">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h3 className={step.done ? "line-through decoration-2" : ""}>{name}</h3>
          <span className={step.plan && !step.plan.fits ? "font-semibold text-warn" : "text-soft"}>{step.done ? t("Done", "पूरा") : weeks(step.plan)}{!step.done && step.plan?.fits ? `, ${step.plan.hours} ${t("hours", "घंटे")}` : ""}</span>
        </div>
        {!step.done && parts && (buildFirst ? [...parts].reverse() : parts)}
        {!step.done && step.kind === "portfolio" && <p>{t("Join what you learnt into one project and put it online.", "सीखी हुई चीज़ें एक प्रोजेक्ट में जोड़ें और उसे ऑनलाइन डालें।")}</p>}
        {!step.done && step.kind === "interview" && <p>{t("Answer the questions for your job aloud, then in writing.", "अपनी जॉब के सवालों के जवाब पहले बोलकर, फिर लिखकर दें।")}{!demo && <> <Link className="link" href="/practice/interview">{t("Open questions", "सवाल खोलें")}</Link></>}</p>}
        {!demo && skill && <Link className="link" href={`/practice/quiz/${skill.id}`}>{t("Take the quiz", "क्विज़ दें")}</Link>}
        {error && <p className="font-semibold text-bad" role="alert">{error}</p>}
      </div>
    </li>
  );
}

/** The road the stones stand beside. */
function Asphalt() {
  return <svg className="absolute top-0 left-4.5 h-full w-4 bg-road" aria-hidden="true"><line x1="8" x2="8" y1="0" y2="100%" stroke="#fcfdf9" strokeWidth="2" strokeDasharray="12 10" opacity=".8" /></svg>;
}

export function RoadmapView({ steps, buildFirst, demo }: { steps: Step[]; buildFirst: boolean; demo?: boolean }) {
  const t = useT();
  const [view, setView] = useState<"list" | "time">("list");
  const done = steps.filter((s) => s.done).length;
  const planned = steps.filter((s) => s.plan?.fits && !s.done);
  // study hours from today to the end of each step: the number on its stone
  const totals = new Map<string, number>();
  let sum = 0;
  for (const s of planned) totals.set(s.key, (sum += s.plan!.hours));
  const last = Math.max(1, ...planned.map((s) => s.plan!.to));
  const tab = (on: boolean) => `min-h-11 px-5 font-bold ${on ? "bg-ink text-page" : "hover:bg-tint"}`;
  return (
    <div className="space-y-6">
      <section>
        <div className="flex justify-between font-semibold"><span>{t("Progress", "प्रगति")}</span><span>{done} / {steps.length}</span></div>
        <progress className="mt-2" max={steps.length} value={done} aria-label={t("Progress", "प्रगति")} />
      </section>
      <section>
        <div className="no-print mb-3 inline-flex border-[1.5px] border-ink" role="group" aria-label={t("View", "दृश्य")}>
          <button className={tab(view === "list")} aria-pressed={view === "list"} onClick={() => setView("list")}>{t("List", "सूची")}</button>
          <button className={tab(view === "time")} aria-pressed={view === "time"} onClick={() => setView("time")}>{t("Timeline", "समय रेखा")}</button>
        </div>
        {view === "list" ? <>
          {sum > 0 && <p className="text-soft">{t("The number on each stone is study hours from today.", "हर पत्थर पर आज से पढ़ाई के घंटे लिखे हैं।")}</p>}
          <ol className="relative"><Asphalt />{steps.map((s) => <Row key={s.key} step={s} total={totals.get(s.key) ?? null} buildFirst={buildFirst} demo={demo} />)}</ol></> : planned.length ? (
          <ol className="space-y-4 py-3">
            {planned.map(({ key, id, plan }) => (
              <li key={key}>
                <div className="flex justify-between gap-3"><b>{SKILL[id!].name}</b><span className="text-soft">{plan!.from === plan!.to ? plan!.from : `${plan!.from}–${plan!.to}`} / {last} {t("weeks", "हफ़्ते")}</span></div>
                <svg viewBox={`0 0 ${last * 10} 10`} preserveAspectRatio="none" className="mt-1 h-4 w-full bg-road" aria-hidden="true"><rect x={(plan!.from - 1) * 10} width={(plan!.to - plan!.from + 1) * 10} height="10" fill="var(--paint)" /></svg>
              </li>
            ))}
          </ol>
        ) : <p className="py-6 text-soft">{t("Nothing is left to schedule.", "अब कुछ शेड्यूल करना बाकी नहीं है।")}</p>}
      </section>
    </div>
  );
}
