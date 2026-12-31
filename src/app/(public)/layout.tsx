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
      <header className="border-b border-line">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-2 px-4">
          <Link href="/" className="py-2 max-[380px]:text-sm"><Logo /></Link>
          <div className="flex shrink-0 items-center">
            <PrefButtons lang={lang} dark={dark} />
            <Link className="btn-text ml-1 whitespace-nowrap" href="/login">{t("Log in", "लॉग इन")}</Link>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mx-auto mt-10 max-w-6xl border-t border-line px-4 py-8 text-soft">
        {missing.length > 0 && (
          <details className="mb-5"><summary className="py-2 font-semibold text-ink">{t("Accounts are not open yet: note for the site owner", "खाते अभी चालू नहीं: साइट के मालिक के लिए")}</summary>
            <p className="break-words">{t("Add these in Vercel, Settings, Environment Variables, then redeploy. The README says where each comes from:", "इन्हें Vercel, Settings, Environment Variables में डालें, फिर redeploy करें। README में लिखा है कि कौन-सा कहाँ मिलेगा:")} <b>{missing.join(", ")}</b></p></details>
        )}
        <p>{t("The hours and matches are guidance. They do not promise a job.", "घंटे और मिलान सलाह हैं। ये नौकरी का वादा नहीं हैं।")}</p>
        <p className="mt-2 flex flex-wrap gap-x-6"><Link className="link py-2" href="/privacy">{t("What we save about you", "हम आपका क्या सेव करते हैं")}</Link><a className="link py-2" href="https://ishantripathi.in">An Ishan build</a></p>
      </footer>
    </>
  );
}
