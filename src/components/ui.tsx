import type { ReactNode } from "react";
import Link from "next/link";
import type { T } from "@/lib/i18n";
import { Icon } from "./icon";

export function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-lg leading-none font-extrabold tracking-tight">
      <svg viewBox="0 0 32 32" className="size-9 shrink-0" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#5a43e8" /><path d="M7 23.5h5.5v-6H18v-6h6" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><circle cx="24" cy="23.5" r="2" fill="#d6d2ff" /></svg>
      Skill Gap Analyzer
    </span>
  );
}

/** A score as a ring. Sizes are SVG attributes, so no inline styles are needed. */
export function Ring({ value, label, unit = "%" }: { value: number; label: string; unit?: "%" | "" }) {
  return (
    <svg viewBox="0 0 120 120" className="mx-auto size-40" role="img" aria-label={label}>
      <circle cx="60" cy="60" r="50" fill="none" stroke="var(--line)" strokeWidth="12" />
      {value > 0 && <circle className="ring-fill" cx="60" cy="60" r="50" fill="none" stroke="var(--brand)" strokeWidth="12" strokeLinecap="round" pathLength="100" strokeDasharray={`${value} 100`} transform="rotate(-90 60 60)" />}
      <text x="60" y={unit ? 70 : 66} textAnchor="middle" fontSize="29" fontWeight="800" fill="var(--ink)">{Math.round(value)}{unit}</text>
      {!unit && <text x="60" y="84" textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--soft)">/ 100</text>}
    </svg>
  );
}

const stage = (t: T, ready: number) => (ready >= 80 ? t("Job ready", "जॉब के लिए तैयार") : ready >= 50 ? t("On track to job ready", "तैयारी सही राह पर") : ready >= 25 ? t("Getting there", "आगे बढ़ रहे हैं") : t("Just starting", "अभी शुरुआत है"));

/** Readiness as the ring, with the skill match and the study hours below it. */
export function ScoreCard({ t, name, match, ready, hours }: { t: T; name: string; match: number; ready: number; hours: number }) {
  return (
    <section className="part text-center">
      <h2 className="text-lg">{t("Job readiness score", "जॉब की तैयारी का अंक")}</h2>
      <div className="mt-3" role="group" aria-label={`${t("Job readiness", "जॉब की तैयारी")}: ${ready}%`}>
        <Ring value={ready} label={`${t("Skill match", "स्किल मिलान")}: ${match}%. ${name}: ${hours} ${t("study hours left", "घंटे की पढ़ाई बाकी")}`} />
      </div>
      <p className="mt-2 font-semibold text-brand-ink">{stage(t, ready)}</p>
      <dl className="mt-4 grid grid-cols-2 divide-x divide-line border-t border-line pt-4">
        <div className="flex flex-col-reverse px-1"><dt className="leading-tight text-soft">{t("Skill match", "स्किल मिलान")}</dt><dd className="text-2xl font-extrabold">{Math.round(match)}%</dd></div>
        <div className="flex flex-col-reverse px-1"><dt className="leading-tight text-soft">{t("Study hours left", "पढ़ाई के घंटे बाकी")}</dt><dd className="text-2xl font-extrabold">{hours}</dd></div>
      </dl>
    </section>
  );
}

export function Priority({ t, weight }: { t: T; weight: number }) {
  const [text, color] = weight >= 3 ? [t("High", "ज़्यादा"), "bg-bad-bg text-bad"] : weight === 2 ? [t("Medium", "मध्यम"), "bg-warn-bg text-warn"] : [t("Low", "कम"), "bg-tint text-brand-ink"];
  return <span className={`shrink-0 self-start rounded-lg px-2.5 py-1 text-base leading-tight font-bold ${color}`}>{text}</span>;
}

export function Tags({ list }: { list: string[] }) {
  return <ul className="flex flex-wrap gap-2">{list.map((x) => <li key={x} className="tag break-words">{x}</li>)}</ul>;
}

export function Empty({ title, text, href, action }: { title: string; text: string; href?: string; action?: string }) {
  return (
    <section className="part py-10 text-center">
      <span className="chip mx-auto size-14"><Icon name="upload" className="size-7" /></span>
      <h2 className="mt-4">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-soft">{text}</p>
      {href && <Link href={href} className="btn mt-6">{action}</Link>}
    </section>
  );
}

export function PageHead({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0"><h1 className="break-words">{title}</h1>{text && <p className="mt-1 max-w-2xl break-words text-soft">{text}</p>}</div>
      {children && <div className="no-print flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}
