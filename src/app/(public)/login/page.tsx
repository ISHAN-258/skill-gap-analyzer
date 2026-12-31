import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { login } from "@/actions/auth";
import { ActionForm, Password } from "@/components/form";
import { getT } from "@/lib/prefs";
import { getUser } from "@/lib/session";

export const metadata: Metadata = { title: "Log in" };

export default async function Login({ searchParams }: { searchParams: Promise<{ link?: string }> }) {
  if (await getUser().catch(() => null)) redirect("/dashboard");
  const t = await getT();
  return (
    <div className="mx-auto max-w-md px-4 py-10"><section className="sheet">
      <h1>{t("Welcome back", "फिर से स्वागत है")}</h1><p className="mt-1 text-soft">{t("Log in to continue your journey.", "अपना सफ़र आगे बढ़ाने के लिए लॉग इन करें।")}</p>
      {(await searchParams).link && <p role="alert" className="mt-3 font-semibold text-warn">{t("That link could not be used here. If you were confirming your email, try logging in. For a reset, ask for a new link and open it in this browser.", "यह लिंक यहाँ नहीं चला। ईमेल पक्का कर रहे थे तो लॉग इन करके देखें। पासवर्ड के लिए नया लिंक मँगाकर इसी ब्राउज़र में खोलें।")}</p>}
      <ActionForm action={login} submit={t("Log in", "लॉग इन")}>
        <label className="mt-4 block font-semibold" htmlFor="email">{t("Email", "ईमेल")}</label>
        <input className="field" id="email" name="email" type="email" autoComplete="email" maxLength={254} required />
        <Password name="password" label={t("Password", "पासवर्ड")} />
      </ActionForm>
      <p className="mt-4 flex flex-wrap justify-between gap-2"><Link className="btn-text" href="/forgot">{t("Forgot password?", "पासवर्ड भूल गए?")}</Link><Link className="btn-text" href="/signup">{t("Create account", "खाता बनाएँ")}</Link></p>
    </section></div>
  );
}
