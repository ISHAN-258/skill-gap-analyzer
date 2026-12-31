"use client";
import { useState, type ReactNode } from "react";
import { ROLE, ROLES } from "@/lib/data/roles";
import { SKILL } from "@/lib/data/skills";
import { analyse, hoursLeft, learnHours } from "@/lib/match";
import { useT } from "./lang";
import { Road, Stone } from "./ui";

/** The first screen: tick what you know and the job comes nearer. The same calculation as the full app. */
export function TryStone({ children }: { children: ReactNode }) {
  const t = useT();
  const [job, setJob] = useState("frontend");
  const [known, setKnown] = useState<string[]>([]);
  const role = ROLE[job];
  const { match, items } = analyse(known.map((id) => ({ id, proof: "project" })), role.needs);
  const hours = hoursLeft(items);
  return (
    <div className="grid gap-x-12 gap-y-4 md:grid-cols-[1fr_17rem] lg:grid-cols-[1fr_24rem] lg:gap-x-16">
      <div className="md:col-start-1">{children}</div>
      <div className="md:col-start-1">
        <label className="font-bold" htmlFor="try-job">{t("The job you want", "जो जॉब चाहिए")}</label>
        <select id="try-job" className="field max-w-md" value={job} onChange={(e) => setJob(e.target.value)}>{ROLES.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
      </div>
      <div className="stone-big md:col-start-2 md:row-span-3 md:row-start-1 md:self-end"><Stone t={t} name={role.name} match={match} hours={hours} /><Road value={match} /></div>
      <fieldset className="min-w-0 md:col-start-1">
        <legend className="font-bold">{t("Tap the skills you already have", "जो स्किल आते हैं, उन पर टैप करें")}</legend>
        <ul className="mt-2 flex flex-wrap gap-2">
          {items.map((i) => (
            <li key={i.id}><label className="flex min-h-11 items-center gap-2 rounded-lg border-[1.5px] border-soft bg-card px-3 font-medium hover:border-ink has-checked:border-[#22282a] has-checked:bg-paint has-checked:text-[#22282a] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink">
              <input type="checkbox" className="size-4 shrink-0 accent-[#22282a] focus-visible:outline-none" checked={known.includes(i.id)} onChange={() => setKnown(known.includes(i.id) ? known.filter((x) => x !== i.id) : [...known, i.id])} />
              {SKILL[i.id].name}{i.status !== "matched" && <span className="font-normal text-soft">{learnHours(i)} {t("h", "घंटे")}</span>}
            </label></li>
          ))}
        </ul>
        <p className="mt-3 text-soft">{hours === 0 ? t("You have every skill on this list. Prove them with the quizzes, then start applying.", "इस सूची के सभी स्किल आपके पास हैं। क्विज़ से साबित करें, फिर आवेदन शुरू करें।") : t("Hours are estimates. A related skill halves the time.", "घंटे अनुमान हैं। मिलता-जुलता स्किल आता हो तो समय आधा लगता है।")}</p>
      </fieldset>
      <p className="sr-only" role="status">{hours} {t("study hours left", "घंटे की पढ़ाई बाकी")}, {Math.round(match)}%</p>
    </div>
  );
}
