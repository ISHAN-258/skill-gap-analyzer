import type { ReactNode } from "react";
import Link from "next/link";

export function Logo({ short = false }: { short?: boolean }) {
  return (
    <span className="flex items-center gap-2 font-bold">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#4f39d9" /><path d="M7 23h5v-6h6v-5h6V7" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><circle cx="24" cy="23" r="2.2" fill="#cfc8ff" /></svg>
      <span className={short ? "sr-only sm:not-sr-only" : ""}>Skill Gap Analyzer</span>
    </span>
  );
}

export function Ring({ value, label, note }: { value: number; label: string; note?: string }) {
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 100 100" className="size-28 shrink-0" role="img" aria-label={`${label}: ${value}%`}>
        <circle cx="50" cy="50" r="42" fill="none" stroke="var(--line)" strokeWidth="10" />
        {value > 0 && <circle cx="50" cy="50" r="42" fill="none" stroke="var(--brand)" strokeWidth="10" strokeLinecap="round" pathLength="100" strokeDasharray={`${value} 100`} transform="rotate(-90 50 50)" />}
        <text x="50" y="58" textAnchor="middle" fontSize="23" fontWeight="700" fill="var(--ink)">{Math.round(value)}%</text>
      </svg>
      <div><h2>{label}</h2>{note && <p className="text-soft">{note}</p>}</div>
    </div>
  );
}

export function Empty({ title, text, href, action }: { title: string; text: string; href?: string; action?: string }) {
  return (
    <section className="card py-12 text-center">
      <h2>{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-soft">{text}</p>
      {href && <Link href={href} className="btn mt-6">{action}</Link>}
    </section>
  );
}

export function PageHead({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div><h1>{title}</h1>{text && <p className="mt-1 max-w-2xl text-soft">{text}</p>}</div>
      {children && <div className="no-print flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}
