import type { Metadata } from "next";
import { startDescription } from "@/actions/analysis";
import { ActionForm } from "@/components/form";
import { PageHead } from "@/components/ui";
import { getT } from "@/lib/prefs";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Paste a job description" };

export default async function Custom() {
  await requireUser();
  const t = await getT();
  return (
    <>
      <PageHead title={t("Paste a job description", "जॉब का विवरण पेस्ट करें")} text={t("Copy a real vacancy from any site. Words such as \"must\" or \"nice to have\" decide how much each skill counts. The text is not saved.", "किसी भी साइट से असली वैकेंसी कॉपी करें। \"must\" या \"nice to have\" जैसे शब्दों से हर स्किल का वज़न तय होता है। टेक्स्ट सेव नहीं होता।")} />
      <ActionForm action={startDescription} submit={t("Find my gap", "मेरी कमी देखें")} className="sheet">
        <label className="font-semibold">{t("Job title", "जॉब का नाम")}<input className="field" name="title" maxLength={80} /></label>
        <label className="mt-4 block font-semibold">{t("Job description, in English", "जॉब का विवरण, अंग्रेज़ी में")}<textarea className="field" name="text" rows={12} maxLength={15000} required /></label>
      </ActionForm>
    </>
  );
}
