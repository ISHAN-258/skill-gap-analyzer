"use client";
import { useMemo, useState } from "react";
import type { Req, Role } from "@/lib/data/roles";
import { SKILL } from "@/lib/data/skills";
import { analyse, hoursLeft, orderGaps, simulate, withSkills, type Held, type Item, type Pace, type Status } from "@/lib/match";
import type { Report } from "@/lib/resume";
import { proofName, statusName, tipText, weightName } from "./labels";
import { useT } from "./lang";
import { Priority, ScoreCard } from "./ui";

const COLOR: Record<Status, string> = { matched: "text-good", partial: "text-warn", missing: "text-bad" };

export function SkillTable({ items }: { items: Item[] }) {
  const t = useT();
  return (
    <ul className="divide-y divide-line">
      {items.map((i) => (
        <li key={i.id} className="py-3">
          <div className="flex items-start justify-between gap-4">
            <span className="font-semibold">{SKILL[i.id].name}
              <span className="block font-normal text-soft">{weightName(t, i.weight)}{i.via ? `, ${t("you know", "आपको आता है")} ${SKILL[i.via].name}` : ""}</span>
            </span>
            <span className="shrink-0 text-right"><b className={COLOR[i.status]}>{statusName(t, i.status)}</b>
              {i.proof && <span className="block text-soft">{proofName(t, i.proof)}</span>}
            </span>
          </div>
          <progress className={`mt-2 ${i.status === "matched" ? "good" : "warn"}`} max={1} value={i.score} aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
}

const Points = ({ list }: { list: string[] }) => <ul className="mt-2 list-disc space-y-1 pl-5">{list.map((x) => <li key={x} className="break-words">{x}</li>)}</ul>;

/** The skill gap screen of the report. The demo and the open analysis use the same part. */
export function GapView({ name, held, needs, pace, resume, certs }: { name: string; held: Held[]; needs: Req[]; pace: Pace; resume?: Report; certs?: Role["certs"] }) {
  const t = useT();
  const [tab, setTab] = useState("overview");
  const [tried, setTried] = useState<string[]>([]);
  const now = useMemo(() => analyse(held, needs), [held, needs]);
  const moves = useMemo(() => simulate(held, needs, pace), [held, needs, pace]);
  const active = tried.filter((id) => moves.some((m) => m.id === id));
  const after = analyse(withSkills(held, active), needs);
  const gaps = orderGaps(now.items);
  const top = [...gaps].sort((a, b) => b.weight - a.weight).slice(0, 5);
  const count = (s: Status) => now.items.filter((i) => i.status === s).length;
  const tabs = [
    ["overview", t("Overview", "एक नज़र")], ["skills", t("Skills", "स्किल")], ["experience", t("Experience", "अनुभव")],
    ["projects", t("Projects", "प्रोजेक्ट")], ["education", t("Education", "शिक्षा")], ["tips", t("Suggestions", "सुझाव")],
  ];
  const noResume = <p className="mt-2 text-soft">{t("Upload a resume to see what it says here.", "रिज़्यूमे देंगे तो यहाँ दिखेगा कि उसमें क्या लिखा है।")}</p>;
  const part = (list: string[] | undefined, key: "experience" | "education") => (!resume ? noResume : list?.length ? <Points list={list} />
    : <p className="mt-2">{tipText(t, key, resume.strengths.includes(key))}.</p>);

  return (
    <div className="space-y-5">
      <div className="grid gap-5 md:grid-cols-[18rem_1fr]">
        <ScoreCard t={t} name={name} match={after.match} ready={after.ready} hours={hoursLeft(after.items, pace)} />
        <section className="part" aria-labelledby="top-gaps">
          <h2 id="top-gaps">{t("Top skill gaps, by priority", "सबसे ज़रूरी कमियाँ")}</h2>
          <p className="text-soft">{count("matched")} {t("have", "हैं")}, {count("partial")} {t("partial", "आधे")}, {count("missing")} {t("missing", "नहीं हैं")}</p>
          {top.length ? <ul className="mt-2 divide-y divide-line">{top.map((g) => <li key={g.id} className="flex items-center justify-between gap-3 py-2.5"><span><b>{SKILL[g.id].name}</b> <span className="text-soft">{statusName(t, g.status)}</span></span><Priority t={t} weight={g.weight} /></li>)}</ul>
            : <p className="mt-3 font-semibold text-good">{t("No gaps left. Prove your skills with quizzes and start applying.", "कोई कमी नहीं बची। क्विज़ से स्किल साबित करें और आवेदन शुरू करें।")}</p>}
        </section>
      </div>

      <section className="part">
        <div className="no-print -mx-1 flex flex-wrap gap-1 border-b border-line pb-3" role="group" aria-label={t("Parts of the result", "नतीजे के हिस्से")}>
          {tabs.map(([id, label]) => <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)} className={`min-h-11 rounded-xl px-3 font-semibold ${tab === id ? "bg-brand text-white" : "text-soft hover:bg-tint hover:text-ink"}`}>{label}</button>)}
        </div>
        <div className="pt-5">
          {tab === "overview" && (moves.length ? <>
            <h2>{t("What if I learn this?", "अगर ये सीख लूँ तो?")}</h2>
            <p className="text-soft">{t("Best gain for your time comes first. Tick a skill and watch the score.", "कम समय में सबसे ज़्यादा फ़ायदा सबसे ऊपर है। टिक करें और अंक देखें।")}</p>
            <p className="mt-2 text-2xl font-extrabold" aria-live="polite">{t("Skill match", "स्किल मिलान")} {Math.round(now.match)}% → {Math.round(after.match)}%</p>
            <ul className="mt-3 divide-y divide-line">
              {moves.map((m) => (
                <li key={m.id}><label className="flex min-h-12 items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-tint has-checked:bg-tint">
                  <input type="checkbox" className="size-5 shrink-0 accent-brand" checked={active.includes(m.id)} onChange={() => setTried(active.includes(m.id) ? active.filter((x) => x !== m.id) : [...active, m.id])} />
                  <span className="grow font-semibold">{SKILL[m.id].name}</span>
                  <span className="shrink-0 text-soft">{m.hours} {t("hours", "घंटे")}</span>
                  <b className="w-16 shrink-0 text-right text-good tabular-nums">+{m.gain.toFixed(1)}%</b>
                </label></li>
              ))}
            </ul></> : <p className="font-semibold">{t("You have every skill on this list.", "इस सूची के सभी स्किल आपके पास हैं।")}</p>)}
          {tab === "skills" && <>
            <h2>{t("Skills this job needs", "इस जॉब के लिए ज़रूरी स्किल")}</h2>
            <SkillTable items={now.items} />
            <details className="mt-4 text-soft">
              <summary className="min-h-11 py-2 font-semibold text-ink">{t("How is this worked out?", "यह कैसे निकला?")}</summary>
              <p>{t("Match = sum of (weight × score) ÷ sum of weights × 100. A skill you have scores 1, a related or beginner skill 0.5, a missing one 0. Weights: must have 3, important 2, good to have 1.",
                "मिलान = (वज़न × अंक) का जोड़ ÷ वज़न का जोड़ × 100। स्किल है तो 1, मिलता-जुलता या शुरुआती है तो 0.5, नहीं है तो 0। वज़न: ज़रूरी 3, अहम 2, हो तो अच्छा 1।")}</p>
              <p className="mt-2">{t("Readiness uses the same sum but multiplies each score by its proof: only listed 0.6, used in work 0.8, quiz passed 1. It is guidance, not a promise of a job.",
                "तैयारी में हर अंक सबूत से गुणा होता है: सिर्फ़ लिखा 0.6, काम में लिया 0.8, क्विज़ पास 1। यह सलाह है, नौकरी की गारंटी नहीं।")}</p>
            </details></>}
          {tab === "experience" && <><h2>{t("Experience in your resume", "आपके रिज़्यूमे में अनुभव")}</h2>{part(resume?.ai?.experience, "experience")}</>}
          {tab === "projects" && <>
            <h2>{t("Projects in your resume", "आपके रिज़्यूमे के प्रोजेक्ट")}</h2>
            {!resume ? noResume : (resume.ai?.projects.length || resume.projects.length) ? <Points list={resume.ai?.projects.length ? resume.ai.projects : resume.projects} /> : <p className="mt-2">{tipText(t, "projects", false)}.</p>}
            {gaps.length > 0 && <><h2 className="mt-6">{t("Build these to close your gaps", "कमी भरने के लिए ये बनाएँ")}</h2><Points list={gaps.slice(0, 5).map((g) => `${SKILL[g.id].name}: ${SKILL[g.id].project}`)} /></>}</>}
          {tab === "education" && <>
            <h2>{t("Education in your resume", "आपके रिज़्यूमे में शिक्षा")}</h2>{part(resume?.ai?.education, "education")}
            {resume?.ai && resume.ai.certifications.length > 0 && <><h2 className="mt-6">{t("Your certificates", "आपके सर्टिफ़िकेट")}</h2><Points list={resume.ai.certifications} /></>}
            {certs && certs.length > 0 && <><h2 className="mt-6">{t("Certificates that suit this job", "इस जॉब के काम के सर्टिफ़िकेट")}</h2><ul className="mt-2 list-disc pl-5">{certs.map((c) => <li key={c.name}><a className="link" href={c.url} target="_blank" rel="noopener noreferrer">{c.name}</a></li>)}</ul></>}</>}
          {tab === "tips" && <>
            {resume?.ai && resume.ai.suggestions.length > 0 && <div className="mb-6"><h2>{t("From Gemini, for your resume", "Gemini के सुझाव, रिज़्यूमे के लिए")}</h2><Points list={resume.ai.suggestions} /></div>}
            {resume && resume.tips.length > 0 && <div className="mb-6"><h2>{t("From our resume checks", "हमारी जाँच से")}</h2><Points list={resume.tips.map((k) => tipText(t, k, false))} /></div>}
            <h2>{t("Learn first", "पहले ये सीखें")}</h2>
            {gaps.length ? <Points list={gaps.slice(0, 5).map((g) => `${SKILL[g.id].name}: ${SKILL[g.id].learn}`)} /> : <p className="mt-2">{t("Nothing is missing for this job.", "इस जॉब के लिए कुछ बाकी नहीं है।")}</p>}</>}
        </div>
      </section>
    </div>
  );
}
