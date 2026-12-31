"use client";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { addSkill, removeSkill, setLevel } from "@/actions/skills";
import type { State } from "@/actions/shared";
import { Message } from "@/components/form";
import { levelName, proofName } from "@/components/labels";
import { useT } from "@/components/lang";
import { SKILL, SKILLS } from "@/lib/data/skills";
import type { Held, Level } from "@/lib/match";

const LEVELS: Level[] = ["beginner", "intermediate", "advanced"];

export function SkillList({ held }: { held: Held[] }) {
  const t = useT();
  const form = useRef<HTMLFormElement>(null);
  const [state, setState] = useState<State>({});
  const [busy, start] = useTransition();
  const act = (work: () => Promise<State>) => start(async () => setState(await work()));
  const add = (data: FormData) => act(async () => {
    const out = await addSkill({}, data);
    if (out.ok) form.current?.reset();
    return out;
  });
  return (
    <section className="part" aria-labelledby="mine">
      <h2 id="mine">{t("Your skills", "आपके स्किल")} ({held.length})</h2>
      <form ref={form} className="mt-3 grid gap-3 sm:grid-cols-[1fr_12rem_auto] sm:items-end" onSubmit={(e) => { e.preventDefault(); add(new FormData(e.currentTarget)); }}>
        <label className="font-semibold">{t("Skill name", "स्किल का नाम")}<input className="field" name="skill" list="all-skills" maxLength={80} autoComplete="off" placeholder="Python" /></label>
        <datalist id="all-skills">{SKILLS.map((s) => <option key={s.id} value={s.name} />)}</datalist>
        <label className="font-semibold">{t("Your level", "आपका स्तर")}<select className="field" name="level" defaultValue="intermediate">{LEVELS.map((l) => <option key={l} value={l}>{levelName(t, l)}</option>)}</select></label>
        <button className="btn" disabled={busy}>{t("Add skill", "स्किल जोड़ें")}</button>
      </form>
      <Message state={state} />
      {held.length === 0 ? <p className="mt-4 text-soft">{t("No skills yet. Add one above or upload a resume.", "अभी कोई स्किल नहीं। ऊपर जोड़ें या रिज़्यूमे दें।")}</p> : (
        <ul className="mt-4 divide-y divide-line">
          {held.map((h) => (
            <li key={h.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
              <span className="grow basis-40 font-semibold">{SKILL[h.id]?.name ?? h.id}<span className="block font-normal text-soft">{proofName(t, h.proof)}{h.proof !== "quiz" && <> <Link className="link" href={`/practice/quiz/${h.id}`}>{t("Prove it", "साबित करें")}</Link></>}</span></span>
              <select className="field mt-0 w-auto" aria-label={`${SKILL[h.id]?.name}: ${t("level", "स्तर")}`} value={h.level ?? "intermediate"} disabled={busy} onChange={(e) => { const level = e.target.value; act(() => setLevel(h.id, level)); }}>{LEVELS.map((l) => <option key={l} value={l}>{levelName(t, l)}</option>)}</select>
              <button className="btn-text" disabled={busy} aria-label={`${t("Remove", "हटाएँ")} ${SKILL[h.id]?.name}`} onClick={() => act(() => removeSkill(h.id))}>{t("Remove", "हटाएँ")}</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
