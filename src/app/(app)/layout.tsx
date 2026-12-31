import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { logout } from "@/actions/auth";
import { Icon } from "@/components/icon";
import { PhoneNav, SideNav } from "@/components/nav";
import { PrefButtons } from "@/components/prefs";
import { Logo } from "@/components/ui";
import { getPrefs } from "@/lib/prefs";
import { getCurrentAnalysis, getSkills, requireUser } from "@/lib/session";

export const metadata: Metadata = { robots: { index: false } };

export default async function AppLayout({ children }: { children: ReactNode }) {
  const { profile } = await requireUser();
  const [{ held }, current, { lang, dark, t }] = await Promise.all([getSkills(), getCurrentAnalysis(), getPrefs()]);
  const todo: string[][] = [];
  if (!held.length) todo.push(["/resume", t("Add your skills", "अपने स्किल जोड़ें")]);
  if (held.length && !current) todo.push(["/jobs", t("Choose a job", "जॉब चुनें")]);
  if (current && !profile.deadline) todo.push(["/roadmap", t("Set your deadline", "अपनी तारीख तय करें")]);
  if (held.some((h) => h.proof !== "quiz")) todo.push(["/practice", t("Prove your skills with a quiz", "क्विज़ से स्किल साबित करें")]);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-card focus:p-3">{t("Skip to content", "सीधे सामग्री पर जाएँ")}</a>
      <header className="no-print sticky top-0 z-20 border-b border-line bg-card">
        <div className="flex h-16 items-center gap-1 px-3 sm:gap-2 sm:px-4">
          <PhoneNav />
          <Link href="/dashboard" className="hidden sm:block"><Logo /></Link>
          <form action="/jobs" role="search" className="ml-auto hidden md:block">
            <label className="sr-only" htmlFor="find">{t("Search jobs or skills", "जॉब या स्किल खोजें")}</label>
            <input id="find" name="q" type="search" maxLength={60} placeholder={t("Search jobs or skills", "जॉब या स्किल खोजें")} className="field mt-0 min-h-11 w-60" />
          </form>
          <div className="ml-auto flex items-center md:ml-0">
            <PrefButtons lang={lang} dark={dark} />
            <details className="relative">
              <summary className="flex min-h-11 list-none items-center gap-1 rounded-lg px-2 hover:bg-tint sm:px-3 [&::-webkit-details-marker]:hidden"><Icon name="bell" /><span className="sr-only">{t("To do", "बाकी")}</span>{todo.length > 0 && <span className="grid size-6 place-items-center rounded-full bg-bad-bg text-base leading-none font-bold text-bad">{todo.length}</span>}</summary>
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-line bg-card p-2 shadow-lg">
                {todo.length ? <ul>{todo.map(([href, name]) => <li key={href}><Link className="flex min-h-11 items-center rounded-lg px-3 hover:bg-tint" href={href}>{name}</Link></li>)}</ul> : <p className="p-3 text-soft">{t("Nothing is waiting.", "कुछ बाकी नहीं है।")}</p>}
              </div>
            </details>
            <Link href="/profile" className="hidden min-h-11 items-center gap-2 rounded-lg px-2 font-semibold hover:bg-tint xl:flex"><span className="num size-9 rounded-full text-base" aria-hidden="true">{[...profile.full_name][0]?.toUpperCase()}</span><span className="max-w-36 truncate">{profile.full_name}</span></Link>
            <form action={logout}><button className="min-h-11 rounded-lg px-2 font-semibold whitespace-nowrap hover:bg-tint sm:px-3">{t("Log out", "लॉग आउट")}</button></form>
          </div>
        </div>
      </header>
      <div className="flex">
        <SideNav />
        <main id="main" className="mx-auto w-full max-w-6xl min-w-0 px-4 py-7 pb-20">{children}</main>
      </div>
    </>
  );
}
