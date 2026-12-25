import Link from "next/link";
import type { ReactNode } from "react";
import { PrefButtons } from "@/components/prefs";
import { Logo } from "@/components/ui";
import { getPrefs } from "@/lib/prefs";

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const { lang, dark, t } = await getPrefs();
  return (
    <>
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2">
          <Link href="/"><Logo /></Link>
          <div className="flex items-center gap-1">
            <nav className="hidden gap-1 md:flex" aria-label={t("Page sections", "पेज के भाग")}>
              <Link className="px-3 py-2 font-medium hover:underline" href="/#how">{t("How it works", "कैसे काम करता है")}</Link>
              <Link className="px-3 py-2 font-medium hover:underline" href="/#features">{t("Features", "खूबियाँ")}</Link>
              <Link className="px-3 py-2 font-medium hover:underline" href="/#faq">{t("FAQ", "सवाल-जवाब")}</Link>
            </nav>
            <PrefButtons lang={lang} dark={dark} />
            <Link className="btn-quiet min-h-11 px-4" href="/login">{t("Log in", "लॉग इन")}</Link>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-2 px-4 py-10 text-soft">
        <span>{t("Results are guidance, not a promise of a job.", "नतीजे सलाह हैं, नौकरी की गारंटी नहीं।")}</span>
        <Link className="link" href="/privacy">{t("Privacy", "निजता")}</Link>
        <Link className="link" href="/demo">{t("Demo", "डेमो")}</Link>
      </footer>
    </>
  );
}
