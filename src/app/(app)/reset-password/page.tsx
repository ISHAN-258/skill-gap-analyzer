import type { Metadata } from "next";
import { resetPassword } from "@/actions/auth";
import { ActionForm, Password } from "@/components/form";
import { PageHead } from "@/components/ui";
import { getT } from "@/lib/prefs";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "New password" };

export default async function Reset() {
  await requireUser();
  const t = await getT();
  return <><PageHead title={t("Choose a new password", "नया पासवर्ड चुनें")} /><ActionForm action={resetPassword} submit={t("Save password", "पासवर्ड सेव करें")} className="sheet max-w-md"><Password name="password" label={t("New password", "नया पासवर्ड")} help={t("8 or more characters", "8 या ज़्यादा अक्षर")} isNew /></ActionForm></>;
}
