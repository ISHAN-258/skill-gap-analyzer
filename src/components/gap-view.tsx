"use client";
import { useMemo, useState } from "react";
import type { Req } from "@/lib/data/roles";
import { SKILL } from "@/lib/data/skills";
import { analyse, simulate, withSkills, type Held, type Item, type Pace, type Status } from "@/lib/match";
import { proofName, statusName, weightName } from "./labels";
import { useT } from "./lang";
import { Ring } from "./ui";

const COLOR: Record<Status, string> = { matched: "text-good", partial: "text-warn", missing: "text-bad" };

export function SkillTable({ items }: { items: Item[] }) {
  const t = useT();
  return (
    <ul className="divide-y divide-line">
      {items.map((i) => (
        <li key={i.id} className="flex flex-wrap items-center justify-between gap-x-4 py-2.5">
          <span className="font-semibold">{SKILL[i.id].name}
            <span className="block font-normal text-soft">{weightName(t, i.weight)}{i.via ? `, ${t("you know", "आपको आता है")} ${SKILL[i.via].name}` : ""}</span>
          </span>
          <span className="text-right"><b className={COLOR[i.status]}>{statusName(t, i.status)}</b>
            {i.proof && <span className="block text-soft">{proofName(t, i.proof)}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Result, skill list and simulator. The demo page uses the same part with sample data. */
export function GapView({ held, needs, pace }: { held: Held[]; needs: Req[]; pace: Pace }) {
  const t = useT();
  const [tried, setTried] = useState<string[]>([]);
  const now = useMemo(() => analyse(held, needs), [held, needs]);
  const moves = useMemo(() => simulate(held, needs, pace), [held, needs, pace]);
  const active = tried.filter((id) => moves.some((m) => m.id === id));
  const after = analyse(withSkills(held, active), needs);
  const count = (s: Status) => now.items.filter((i) => i.status === s).length;

  return (
    <div className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <section className="card"><Ring value={now.match} label={t("Skill match", "स्किल मिलान")} note={`${count("matched")} ${t("have", "हैं")}, ${count("partial")} ${t("partial", "आधे")}, ${count("missing")} ${t("missing", "नहीं हैं")}`} /></section>
        <section className="card"><Ring value={now.ready} label={t("Job readiness", "जॉब की तैयारी")} note={t("Counts proof. Pass quizzes to raise it.", "सबूत गिनता है। क्विज़ पास करके बढ़ाएँ।")} /></section>
      </div>

      {moves.length > 0 ? (
        <section className="card" aria-labelledby="sim">
          <h2 id="sim">{t("What if I learn this?", "अगर ये सीख लूँ तो?")}</h2>
          <p className="text-soft">{t("Best gain for your time comes first. Tick skills to see the change.", "कम समय में सबसे ज़्यादा फ़ायदा सबसे ऊपर है। टिक करके बदलाव देखें।")}</p>
          <p className="mt-4 text-2xl font-bold" aria-live="polite">{Math.round(now.match)}% → <span className="text-brand-ink">{Math.round(after.match)}%</span></p>
          <progress className="mt-2" max={100} value={after.match} aria-label={t("Match after learning", "सीखने के बाद मिलान")} />
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {moves.map((m) => (
              <li key={m.id}><label className="flex min-h-12 items-center gap-3 rounded-lg border border-line px-3 py-2 has-checked:border-brand has-checked:bg-tint">
                <input type="checkbox" className="size-5 shrink-0 accent-brand" checked={active.includes(m.id)} onChange={() => setTried(active.includes(m.id) ? active.filter((x) => x !== m.id) : [...active, m.id])} />
                <span className="grow font-medium">{SKILL[m.id].name}<span className="block text-soft">{m.hours} {t("hours", "घंटे")}</span></span>
                <b>+{m.gain.toFixed(1)}%</b>
              </label></li>
            ))}
          </ul>
        </section>
      ) : <section className="card"><h2>{t("No gaps left", "कोई कमी नहीं बची")}</h2><p className="text-soft">{t("You have every skill on this list. Prove them with quizzes and start applying.", "इस सूची के सभी स्किल आपके पास हैं। क्विज़ से साबित करें और आवेदन शुरू करें।")}</p></section>}

      <section className="card" aria-labelledby="skills-list">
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
