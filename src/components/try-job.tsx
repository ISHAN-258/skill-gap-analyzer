"use client";
import { useState } from "react";
import { ROLE, ROLES } from "@/lib/data/roles";
import { SKILL } from "@/lib/data/skills";
import { analyse, hoursLeft } from "@/lib/match";
import { useT } from "./lang";
import { Ring } from "./ui";

/** Tick what you know and the score moves. The same calculation as the full app. */
export function TryJob() {
  const t = useT();
  const [job, setJob] = useState("frontend");
  const [known, setKnown] = useState<string[]>(["html", "css"]);
  const role = ROLE[job];
  const { match, items } = analyse(known.map((id) => ({ id, proof: "project" })), role.needs);
  const hours = hoursLeft(items);
  return (
    <div className="part grid gap-x-10 gap-y-5 md:grid-cols-[1fr_15rem]">
      <div className="min-w-0">
        <label className="font-bold" htmlFor="try-job">{t("The job you want", "जो जॉब चाहिए")}</label>
        <select id="try-job" className="field max-w-md" value={job} onChange={(e) => setJob(e.target.value)}>{ROLES.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
        <fieldset className="mt-5 min-w-0">
          <legend className="font-bold">{t("Tap the skills you already have", "जो स्किल आते हैं, उन पर टैप करें")}</legend>
          <ul className="mt-2 flex flex-wrap gap-2">
            {items.map((i) => (
              <li key={i.id}><label className="flex min-h-11 items-center gap-2 rounded-xl border border-edge bg-card px-3 font-medium hover:border-brand has-checked:border-brand has-checked:bg-tint has-checked:text-brand-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand">
                <input type="checkbox" className="size-4 shrink-0 accent-brand focus-visible:outline-none" checked={known.includes(i.id)} onChange={() => setKnown(known.includes(i.id) ? known.filter((x) => x !== i.id) : [...known, i.id])} />{SKILL[i.id].name}
              </label></li>
            ))}
          </ul>
        </fieldset>
      </div>
      <div className="self-center text-center">
        <Ring value={match} label={`${t("Skill match", "स्किल मिलान")}: ${match}%`} />
        <p className="mt-2 text-lg font-bold" aria-live="polite">{t(`${hours} study hours left`, `${hours} घंटे की पढ़ाई बाकी`)}</p>
      </div>
    </div>
  );
}
