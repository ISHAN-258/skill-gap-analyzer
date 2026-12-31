import Link from "next/link";
import type { ReactNode } from "react";
import { PrefButtons } from "@/components/prefs";
import { Logo } from "@/components/ui";
import { missingKeys } from "@/lib/env";
import { getPrefs } from "@/lib/prefs";

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const { lang, dark, t } = await getPrefs();
  const missing = missingKeys();
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-card no-print">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-2 px-4">
          <Link href="/" className="py-2 max-sm:[&>span]:max-w-28 max-sm:[&>span]:text-base"><Logo /></Link>
          <nav aria-label={t("Main menu", "मुख्य मेनू")} className="hidden gap-1 lg:flex">
            {[["/#how", t("How it works", "कैसे काम करता है")], ["/#features", t("Features", "सुविधाएँ")], ["/#jobs", t("Jobs", "जॉब")], ["/#faq", t("FAQ", "सवाल")]].map(([href, name]) => <Link key={href} href={href} className="flex min-h-11 items-center rounded-lg px-3 font-semibold hover:bg-tint">{name}</Link>)}
          </nav>
          <div className="flex shrink-0 items-center">
            <PrefButtons lang={lang} dark={dark} />
            <Link className="flex min-h-11 items-center rounded-lg px-3 font-semibold whitespace-nowrap hover:bg-tint" href="/login">{t("Log in", "लॉग इन")}</Link>
            <Link className="btn ml-2 min-h-11 whitespace-nowrap max-md:hidden" href={missing.length ? "/analyze" : "/signup"}>{t("Get started", "शुरू करें")}</Link>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mx-auto mt-14 max-w-6xl no-print border-t border-line px-4 py-8 text-soft">
        {missing.length > 0 && (
          <details className="mb-5"><summary className="min-h-11 py-2 font-semibold text-ink">{t("Accounts are not open yet: note for the site owner", "खाते अभी चालू नहीं: साइट के मालिक के लिए")}</summary>
            <p className="break-words">{t("Add these in Vercel, Settings, Environment Variables, then redeploy. The README says where each comes from:", "इन्हें Vercel, Settings, Environment Variables में डालें, फिर redeploy करें। README में लिखा है कि कौन-सा कहाँ मिलेगा:")} <b>{missing.join(", ")}</b></p><Link className="link inline-block py-2" href="/setup">{t("Check the setup", "सेटअप जाँचें")}</Link></details>
        )}
        <p>{t("The hours and matches are guidance. They do not promise a job.", "घंटे और मिलान सलाह हैं। ये नौकरी का वादा नहीं हैं।")}</p>
        <p className="mt-2 flex flex-wrap gap-x-6"><Link className="link py-2" href="/privacy">{t("What we save about you", "हम आपका क्या सेव करते हैं")}</Link></p>
      </footer>
    </>
  );
}
