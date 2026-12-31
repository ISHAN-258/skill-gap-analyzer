"use client";
import { useMemo, useState } from "react";
import type { Req } from "@/lib/data/roles";
import { SKILL } from "@/lib/data/skills";
import { analyse, hoursLeft, simulate, withSkills, type Held, type Item, type Pace, type Status } from "@/lib/match";
import { proofName, statusName, weightName } from "./labels";
import { useT } from "./lang";
import { Facts, Road, Stone } from "./ui";

const COLOR: Record<Status, string> = { matched: "text-good", partial: "text-warn", missing: "text-bad" };

export function SkillTable({ items }: { items: Item[] }) {
  const t = useT();
  return (
    <ul className="divide-y divide-line">
      {items.map((i) => (
        <li key={i.id} className="flex items-center justify-between gap-4 py-2.5">
          <span className="font-semibold">{SKILL[i.id].name}
            <span className="block font-normal text-soft">{weightName(t, i.weight)}{i.via ? `, ${t("you know", "आपको आता है")} ${SKILL[i.via].name}` : ""}</span>
          </span>
          <span className="shrink-0 text-right"><b className={COLOR[i.status]}>{statusName(t, i.status)}</b>
            {i.proof && <span className="block text-soft">{proofName(t, i.proof)}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Result, skill list and simulator. The demo page uses the same part with sample data. */
export function GapView({ name, held, needs, pace }: { name: string; held: Held[]; needs: Req[]; pace: Pace }) {
  const t = useT();
  const [tried, setTried] = useState<string[]>([]);
  const now = useMemo(() => analyse(held, needs), [held, needs]);
  const moves = useMemo(() => simulate(held, needs, pace), [held, needs, pace]);
  const active = tried.filter((id) => moves.some((m) => m.id === id));
  const after = analyse(withSkills(held, active), needs);
  const count = (s: Status) => now.items.filter((i) => i.status === s).length;

  return (
    <div className="space-y-10">
      <div className="grid items-start gap-x-12 gap-y-6 md:grid-cols-[17rem_1fr]">
        <div className="md:sticky md:top-20"><Stone t={t} name={name} match={after.match} hours={hoursLeft(after.items, pace)} /><Road value={after.match} /></div>
        <div>
          <Facts t={t} match={now.match} ready={now.ready} note={`${count("matched")} ${t("have", "हैं")}, ${count("partial")} ${t("partial", "आधे")}, ${count("missing")} ${t("missing", "नहीं हैं")}`} />
          {moves.length > 0 ? (
            <section className="mt-7" aria-labelledby="sim">
              <h2 id="sim">{t("What if I learn this?", "अगर ये सीख लूँ तो?")}</h2>
              <p className="text-soft">{t("Best gain for your time comes first. Tick a skill and watch the stone.", "कम समय में सबसे ज़्यादा फ़ायदा सबसे ऊपर है। टिक करें और पत्थर देखें।")}</p>
              <p className="mt-2 font-sign text-3xl font-semibold" aria-live="polite">{Math.round(now.match)}% → {Math.round(after.match)}%</p>
              <ul className="mt-2 divide-y divide-line border-y border-line">
                {moves.map((m) => (
                  <li key={m.id}><label className="flex min-h-12 items-center gap-3 px-1 py-1.5 hover:bg-tint has-checked:bg-tint">
                    <input type="checkbox" className="size-5 shrink-0 accent-brand" checked={active.includes(m.id)} onChange={() => setTried(active.includes(m.id) ? active.filter((x) => x !== m.id) : [...active, m.id])} />
                    <span className="grow font-semibold">{SKILL[m.id].name}</span>
                    <span className="shrink-0 text-soft">{m.hours} {t("hours", "घंटे")}</span>
                    <b className="w-16 shrink-0 text-right tabular-nums">+{m.gain.toFixed(1)}%</b>
                  </label></li>
                ))}
              </ul>
            </section>
          ) : <section className="mt-7"><h2>{t("No gaps left", "कोई कमी नहीं बची")}</h2><p className="text-soft">{t("You have every skill on this list. Prove them with quizzes and start applying.", "इस सूची के सभी स्किल आपके पास हैं। क्विज़ से साबित करें और आवेदन शुरू करें।")}</p></section>}
        </div>
      </div>

      <section className="part" aria-labelledby="skills-list">
        <h2 id="skills-list">{t("Skills this job needs", "इस जॉब के लिए ज़रूरी स्किल")}</h2>
        <SkillTable items={now.items} />
        <details className="mt-4 text-soft">
          <summary className="min-h-11 py-2 font-semibold text-ink">{t("How is this worked out?", "यह कैसे निकला?")}</summary>
          <p>{t("Match = sum of (weight × score) ÷ sum of weights × 100. A skill you have scores 1, a related or beginner skill 0.5, a missing one 0. Weights: must have 3, important 2, good to have 1.",
            "मिलान = (वज़न × अंक) का जोड़ ÷ वज़न का जोड़ × 100। स्किल है तो 1, मिलता-जुलता या शुरुआती है तो 0.5, नहीं है तो 0। वज़न: ज़रूरी 3, अहम 2, हो तो अच्छा 1।")}</p>
          <p className="mt-2">{t("Readiness uses the same sum but multiplies each score by its proof: only listed 0.6, used in work 0.8, quiz passed 1. It is guidance, not a promise of a job.",
            "तैयारी में हर अंक सबूत से गुणा होता है: सिर्फ़ लिखा 0.6, काम में लिया 0.8, क्विज़ पास 1। यह सलाह है, नौकरी की गारंटी नहीं।")}</p>
        </details>
      </section>
    </div>
  );
}
