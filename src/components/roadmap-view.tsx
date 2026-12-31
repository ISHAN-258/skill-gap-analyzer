"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { setStep } from "@/actions/analysis";
import { SKILL } from "@/lib/data/skills";
import type { PlanStep } from "@/lib/match";
import { Icon } from "./icon";
import { useT } from "./lang";
import { Priority } from "./ui";

export type Step = { key: string; id: string | null; kind: "skill" | "portfolio" | "interview"; done: boolean; plan?: PlanStep; weight?: number };

function useWeeks() {
  const t = useT();
  return (p?: PlanStep) => (!p ? "" : !p.fits ? t("Does not fit before your deadline", "तारीख से पहले नहीं हो पाएगा") : p.from === p.to ? `${t("Week", "हफ़्ता")} ${p.from}` : `${t("Week", "हफ़्ता")} ${p.from}–${p.to}`);
}

function Row({ step, buildFirst, demo }: { step: Step; buildFirst: boolean; demo?: boolean }) {
  const t = useT();
  const weeks = useWeeks();
  const [busy, start] = useTransition();
  const [error, setError] = useState("");
  const skill = step.id ? SKILL[step.id] : null;
  const name = skill?.name ?? (step.kind === "portfolio" ? t("Portfolio project", "पोर्टफ़ोलियो प्रोजेक्ट") : t("Interview practice", "इंटरव्यू अभ्यास"));
  const parts = skill && [<p key="learn"><b>{t("Learn", "सीखें")}:</b> {skill.learn}. <a className="link" href={skill.url} target="_blank" rel="noopener noreferrer">{t("Open course or guide", "कोर्स या गाइड खोलें")}</a></p>, <p key="build"><b>{t("Build", "बनाएँ")}:</b> {skill.project}</p>];
  return (
    <li className="flex gap-3 py-4">
      {demo ? <span className="mt-1 size-6 shrink-0 rounded-full border-2 border-edge" aria-hidden="true" /> : <input type="checkbox" className="mt-1 size-6 shrink-0 accent-brand" checked={step.done} disabled={busy} aria-label={`${name}: ${t("done", "पूरा")}`}
        onChange={(e) => { const done = e.target.checked; start(async () => setError((await setStep(step.key, done)).error ?? "")); }} />}
      <div className="min-w-0 grow">
        <div className="flex items-start justify-between gap-3">
          <h3 className={`text-lg leading-snug ${step.done ? "text-soft line-through decoration-2" : ""}`}>{name}</h3>
          {step.weight ? <Priority t={t} weight={step.weight} /> : null}
        </div>
        {(step.done || step.plan) && <p className={`flex items-center gap-1.5 ${step.plan && !step.plan.fits ? "font-semibold text-warn" : "text-soft"}`}><Icon name={step.done ? "check" : "clock"} className="size-4" />{step.done ? t("Done", "पूरा") : `${weeks(step.plan)}${step.plan?.fits ? `, ${step.plan.hours} ${t("hours", "घंटे")}` : ""}`}</p>}
        {!step.done && parts && <div className="mt-1 space-y-1">{buildFirst ? [...parts].reverse() : parts}</div>}
        {!step.done && step.kind === "portfolio" && <p>{t("Join what you learnt into one project and put it online.", "सीखी हुई चीज़ें एक प्रोजेक्ट में जोड़ें और उसे ऑनलाइन डालें।")}</p>}
        {!step.done && step.kind === "interview" && <p>{t("Answer the questions for your job aloud, then in writing.", "अपनी जॉब के सवालों के जवाब पहले बोलकर, फिर लिखकर दें।")}{!demo && <> <Link className="link" href="/practice/interview">{t("Open questions", "सवाल खोलें")}</Link></>}</p>}
        {!demo && skill && <Link className="link inline-block py-1" href={`/practice/quiz/${skill.id}`}>{t("Take the quiz", "क्विज़ दें")}</Link>}
        {error && <p className="font-semibold text-bad" role="alert">{error}</p>}
      </div>
    </li>
  );
}

export function RoadmapView({ steps, buildFirst, demo }: { steps: Step[]; buildFirst: boolean; demo?: boolean }) {
  const t = useT();
  const [view, setView] = useState<"list" | "time">("list");
  const done = steps.filter((s) => s.done).length;
  const planned = steps.filter((s) => s.plan?.fits && !s.done);
  const last = Math.max(1, ...planned.map((s) => s.plan!.to));
  const skills = steps.filter((s) => s.kind === "skill");
  // must-have skills come first in the order; whatever they need stays with them
  const cut = skills.findLastIndex((s) => (s.weight ?? 0) >= 3) + 1;
  const phases = [
    [t("Must-have skills", "ज़रूरी स्किल"), skills.slice(0, cut)], [t("More skills for this job", "इस जॉब के बाकी स्किल"), skills.slice(cut)],
    [t("Projects", "प्रोजेक्ट"), steps.filter((s) => s.kind === "portfolio")], [t("Interview preparation", "इंटरव्यू की तैयारी"), steps.filter((s) => s.kind === "interview")],
  ].filter(([, list]) => list.length) as [string, Step[]][];
  const tab = (on: boolean) => `min-h-11 rounded-xl px-5 font-bold ${on ? "bg-brand text-white" : "hover:bg-tint"}`;
  return (
    <div className="space-y-5">
      <section className="part">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-bold">{t("Overall progress", "कुल प्रगति")}: <span>{done} / {steps.length}</span></p>
          <div className="no-print inline-flex rounded-2xl border border-line p-1" role="group" aria-label={t("View", "दृश्य")}>
            <button className={tab(view === "list")} aria-pressed={view === "list"} onClick={() => setView("list")}>{t("List", "सूची")}</button>
            <button className={tab(view === "time")} aria-pressed={view === "time"} onClick={() => setView("time")}>{t("Timeline", "समय रेखा")}</button>
          </div>
        </div>
        <progress className="mt-3" max={steps.length || 1} value={done} aria-label={t("Overall progress", "कुल प्रगति")} />
      </section>
      {view === "list" ? phases.map(([name, list], i) => (
        <section key={name} className="part">
          <h2 className="flex items-center gap-3"><span className="num">{i + 1}</span><span>{t("Phase", "चरण")} {i + 1}: {name}</span></h2>
          <ol className="mt-2 divide-y divide-line">{list.map((s) => <Row key={s.key} step={s} buildFirst={buildFirst} demo={demo} />)}</ol>
        </section>
      )) : (
        <section className="part">{planned.length ? (
          <ol className="space-y-5">
            {planned.map(({ key, id, plan }) => (
              <li key={key}>
                <div className="flex justify-between gap-3"><b>{SKILL[id!].name}</b><span className="shrink-0 text-soft">{plan!.from === plan!.to ? plan!.from : `${plan!.from}–${plan!.to}`} / {last} {t("weeks", "हफ़्ते")}</span></div>
                <svg viewBox={`0 0 ${last * 10} 10`} preserveAspectRatio="none" className="mt-1.5 h-3 w-full rounded-full bg-line" aria-hidden="true"><rect x={(plan!.from - 1) * 10} width={(plan!.to - plan!.from + 1) * 10} height="10" fill="var(--brand)" /></svg>
              </li>
            ))}
          </ol>
        ) : <p className="text-soft">{t("Nothing is left to schedule.", "अब कुछ शेड्यूल करना बाकी नहीं है।")}</p>}</section>
      )}
    </div>
  );
}
