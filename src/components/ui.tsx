import type { ReactNode } from "react";
import Link from "next/link";
import type { T } from "@/lib/i18n";

export function Logo() {
  return (
    <span className="flex items-center gap-2 font-sign text-[1.35rem] leading-none font-semibold">
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true"><path d="M5 30V15a11 11 0 0 1 22 0v15Z" fill="#fcfdf9" stroke="#22282a" strokeWidth="2" /><path d="M5 16v-1a11 11 0 0 1 22 0v1Z" fill="#f5b700" stroke="#22282a" strokeWidth="2" /><path d="M10 22h12M12.5 26h7" stroke="#22282a" strokeWidth="2.2" /></svg>
      Skill Gap Analyzer
    </span>
  );
}

/** The score of the whole app: a highway milestone. The paint shows the match, the stone the study hours left. */
export function Stone({ t, name, match, hours }: { t: T; name: string; match: number; hours: number }) {
  return (
    <div className="stone" role="img" aria-label={`${t("Skill match", "स्किल मिलान")}: ${match}%. ${name}: ${hours} ${t("study hours left", "घंटे की पढ़ाई बाकी")}`}>
      <div className="stone-cap">{Math.round(match)}%</div>
      <div className="stone-body">
        <span className="stone-name">{name}</span>
        <span className="stone-hours">{hours}</span>
        <span className="text-xl leading-none">{t("study hours left", "घंटे की पढ़ाई बाकी")}</span>
      </div>
    </div>
  );
}

/** Asphalt with a yellow line that grows as the job gets nearer. Widths are SVG attributes, so no inline styles are needed. */
export function Road({ value }: { value: number }) {
  return (
    <svg className="block h-9 w-full bg-road" aria-hidden="true">
      <line x1="0" x2="100%" y1="18" y2="18" stroke="#fcfdf9" strokeWidth="3" strokeDasharray="18 14" opacity=".75" />
      <rect className="road-fill" x="0" y="13" width={`${value}%`} height="10" fill="#f5b700" />
    </svg>
  );
}

/** Match and readiness in words beside the stone. */
export function Facts({ t, match, ready, note }: { t: T; match: number; ready: number; note?: string }) {
  return (
    <dl className="divide-y divide-line border-y border-line">
      <div className="flex items-center gap-4 py-3"><dd className="order-first w-22 shrink-0 font-sign text-5xl leading-none font-semibold">{Math.round(match)}%</dd><dt><b>{t("Skill match", "स्किल मिलान")}</b>{note && <span className="block text-soft">{note}</span>}</dt></div>
      <div className="flex items-center gap-4 py-3" role="group" aria-label={`${t("Job readiness", "जॉब की तैयारी")}: ${ready}%`}><dd className="order-first w-22 shrink-0 font-sign text-5xl leading-none font-semibold">{Math.round(ready)}%</dd><dt><b>{t("Job readiness", "जॉब की तैयारी")}</b><span className="block text-soft">{t("Counts proof. Pass quizzes to raise it.", "सबूत गिनता है। क्विज़ पास करके बढ़ाएँ।")}</span></dt></div>
    </dl>
  );
}

export function Empty({ title, text, href, action }: { title: string; text: string; href?: string; action?: string }) {
  return (
    <section className="part py-8">
      <h2>{title}</h2>
      <p className="mt-2 max-w-md text-soft">{text}</p>
      {href && <Link href={href} className="btn mt-6">{action}</Link>}
    </section>
  );
}

export function PageHead({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0"><h1 className="break-words">{title}</h1>{text && <p className="mt-1 max-w-2xl text-soft">{text}</p>}</div>
      {children && <div className="no-print flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}
