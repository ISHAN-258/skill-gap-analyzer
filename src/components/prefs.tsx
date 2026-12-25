"use client";
import { useTransition } from "react";
import { setPref } from "@/actions/auth";
import { useT } from "./lang";

export function PrefButtons({ lang, dark }: { lang: "en" | "hi"; dark: boolean }) {
  const [busy, start] = useTransition();
  const t = useT();
  const style = "min-h-11 rounded-lg px-3 font-semibold hover:bg-tint";
  return (
    <div className="flex">
      <button className={style} disabled={busy} lang={lang === "hi" ? "en" : "hi"} aria-label={lang === "hi" ? "Change language to English" : "भाषा हिन्दी करें"}
        onClick={() => start(() => setPref("lang", lang === "hi" ? "en" : "hi"))}>{lang === "hi" ? "EN" : "हिं"}</button>
      <button className={style} disabled={busy} aria-label={dark ? t("Use light theme", "हल्की थीम") : t("Use dark theme", "गहरी थीम")}
        onClick={() => start(() => setPref("theme", dark ? "light" : "dark"))}>
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          {dark ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5" /></> : <path d="M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10Z" strokeLinejoin="round" />}
        </svg>
      </button>
    </div>
  );
}
