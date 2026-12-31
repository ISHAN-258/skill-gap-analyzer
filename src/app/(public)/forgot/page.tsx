import type { Metadata } from "next";
import { forgot } from "@/actions/auth";
import { ActionForm } from "@/components/form";
import { getT } from "@/lib/prefs";

export const metadata: Metadata = { title: "Reset password" };

export default async function Forgot() {
  const t = await getT();
  return (
    <div className="mx-auto max-w-md px-4 py-10"><section className="sheet">
      <h1>{t("Reset password", "पासवर्ड बदलें")}</h1>
      <p className="mt-2 text-soft">{t("We will email you a link.", "हम आपको ईमेल पर लिंक भेजेंगे।")}</p>
      <ActionForm action={forgot} submit={t("Send link", "लिंक भेजें")}>
        <label className="mt-4 block font-semibold" htmlFor="email">{t("Email", "ईमेल")}</label>
        <input className="field" id="email" name="email" type="email" autoComplete="email" maxLength={254} required />
      </ActionForm>
    </section></div>
  );
}
