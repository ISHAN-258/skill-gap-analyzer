import type { Metadata } from "next";
import Link from "next/link";
import { signup } from "@/actions/auth";
import { ActionForm, Password } from "@/components/form";
import { getT } from "@/lib/prefs";

export const metadata: Metadata = { title: "Create account" };

export default async function Signup() {
  const t = await getT();
  return (
    <div className="mx-auto max-w-md px-4 py-10"><section className="sheet">
      <h1>{t("Create account", "खाता बनाएँ")}</h1>
      <ActionForm action={signup} submit={t("Create account", "खाता बनाएँ")}>
        <label className="mt-4 block font-semibold" htmlFor="name">{t("Full name", "पूरा नाम")}</label>
        <input className="field" id="name" name="name" autoComplete="name" maxLength={100} required />
        <label className="mt-4 block font-semibold" htmlFor="email">{t("Email", "ईमेल")}</label>
        <input className="field" id="email" name="email" type="email" autoComplete="email" maxLength={254} required />
        <Password name="password" label={t("Password", "पासवर्ड")} help={t("8 or more characters", "8 या ज़्यादा अक्षर")} isNew />
      </ActionForm>
      <p className="mt-4 text-soft">{t("We save your name, email, skills and results.", "हम आपका नाम, ईमेल, स्किल और नतीजे सेव करते हैं।")} <Link className="link" href="/privacy">{t("Privacy", "निजता")}</Link></p>
      <Link className="btn-text mt-2" href="/login">{t("Already have an account? Log in", "खाता है? लॉग इन करें")}</Link>
    </section></div>
  );
}
