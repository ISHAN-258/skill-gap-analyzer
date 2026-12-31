"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { GapView } from "@/components/gap-view";
import { useT } from "@/components/lang";
import { ResumeResult } from "@/components/resume-result";
import { RoadmapView, type Step } from "@/components/roadmap-view";
import { Uploader, WhatWeRead } from "@/components/uploader";
import { ROLE, ROLES } from "@/lib/data/roles";
import { SKILL } from "@/lib/data/skills";
import { analyse, orderGaps, plan, recommend } from "@/lib/match";
import type { Report } from "@/lib/resume";

/** The whole journey on one page: resume, score, job, gap, roadmap. It lives in the browser only. */
export function OpenAnalysis({ ai, accounts }: { ai: boolean; accounts: boolean }) {
  const t = useT();
  const result = useRef<HTMLDivElement>(null);
  const [resume, setResume] = useState<{ report: Report; name: string } | null>(null);
  const [off, setOff] = useState<string[]>([]);
  const [job, setJob] = useState("");
  useEffect(() => { if (resume) result.current?.scrollIntoView({ block: "start" }); }, [resume]);
  const held = useMemo(() => (resume?.report.skills ?? []).filter((s) => !off.includes(s.id)).map((s) => ({ id: s.id, proof: s.evidence })), [resume, off]);
  const best = useMemo(() => recommend(held).slice(0, 6), [held]);
  const role = ROLE[job];
  const steps: Step[] = role ? [
    ...plan(orderGaps(analyse(held, role.needs).items), 2, "normal", null).map((p): Step => ({ key: p.id, id: p.id, kind: "skill", done: false, plan: p, weight: role.needs.find((n) => n.id === p.id)?.weight })),
    { key: "portfolio", id: null, kind: "portfolio", done: false }, { key: "interview", id: null, kind: "interview", done: false },
  ] : [];
  return (
    <div className="space-y-6">
      <div className="no-print space-y-5">
        <Uploader ai={ai} onReport={(report, name) => { setResume({ report, name }); setOff([]); setJob(""); }} />
        {!resume && <WhatWeRead />}
      </div>
      {resume && (
        <div ref={result} className="space-y-10 scroll-mt-4">
          <ResumeResult report={resume.report} fileName={resume.name} skills={resume.report.skills.length ? <>
            <p className="mb-3 text-soft">{t("Untick any skill that is wrong.", "जो स्किल गलत हो उसका टिक हटाएँ।")}</p>
            <ul className="flex flex-wrap gap-2">{resume.report.skills.map((s) => <li key={s.id}><label className="flex min-h-11 items-center gap-2 rounded-xl border border-edge px-3 font-semibold has-checked:border-brand has-checked:bg-tint has-checked:text-brand-ink"><input type="checkbox" className="size-4 accent-brand" checked={!off.includes(s.id)} onChange={() => setOff(off.includes(s.id) ? off.filter((x) => x !== s.id) : [...off, s.id])} />{SKILL[s.id].name}</label></li>)}</ul></>
            : <p>{t("No known skill was found. Check the Markdown text above: is it readable?", "कोई जाना हुआ स्किल नहीं मिला। ऊपर Markdown टेक्स्ट देखें: क्या वह पढ़ा जा रहा है?")}</p>} />

          {held.length > 0 && <section aria-labelledby="pick">
            <h2 id="pick" className="text-2xl font-extrabold sm:text-3xl">{t("Now pick your target job", "अब अपनी जॉब चुनें")}</h2>
            <p className="text-soft">{t("These suit your skills best.", "ये आपके स्किल से सबसे ज़्यादा मिलती हैं।")}</p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{best.map((r) => (
              <li key={r.role.id}><button aria-pressed={job === r.role.id} onClick={() => setJob(r.role.id)} className={`w-full rounded-2xl border bg-card p-4 text-left shadow-soft hover:border-brand ${job === r.role.id ? "border-brand ring-2 ring-brand" : "border-line"}`}>
                <span className="flex items-start justify-between gap-3"><b className="text-lg leading-snug">{r.role.name}</b><b className="text-lg text-brand-ink">{Math.round(r.match)}%</b></span>
                <progress className="mt-2" max={100} value={r.match} aria-hidden="true" /></button></li>
            ))}</ul>
            <label className="mt-4 block max-w-md font-semibold">{t("Or any of the 15 jobs", "या 15 में से कोई भी जॉब")}
              <select className="field" value={job} onChange={(e) => setJob(e.target.value)}><option value="">{t("Choose a job", "जॉब चुनें")}</option>{ROLES.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
          </section>}

          {role && held.length > 0 && <>
            <section aria-labelledby="your-gap"><h2 id="your-gap" className="mb-4 text-2xl font-extrabold sm:text-3xl">{t("Skill gap analysis", "स्किल गैप")}: {role.name}</h2><GapView key={role.id} name={role.name} held={held} needs={role.needs} pace="normal" resume={resume.report} certs={role.certs} /></section>
            <section aria-labelledby="your-road"><h2 id="your-road" className="text-2xl font-extrabold sm:text-3xl">{t("Your learning roadmap", "आपका सीखने का रोडमैप")}</h2><p className="mb-4 text-soft">{t("At 2 hours a day, 6 days a week. Hours are estimates.", "रोज़ 2 घंटे, हफ़्ते में 6 दिन के हिसाब से। घंटे अनुमान हैं।")}</p><RoadmapView steps={steps} buildFirst={false} demo /></section>
            {accounts && <p><Link className="btn" href="/signup">{t("Create account to save this", "इसे सेव करने के लिए खाता बनाएँ")}</Link></p>}
          </>}
        </div>
      )}
    </div>
  );
}
