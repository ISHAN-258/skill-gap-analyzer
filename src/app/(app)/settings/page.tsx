import type { Metadata } from "next";
import { changePassword, deleteAccount, logoutEverywhere } from "@/actions/auth";
import { ActionButton, ActionForm, Password } from "@/components/form";
import { PageHead } from "@/components/ui";
import { getT } from "@/lib/prefs";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Settings" };

export default async function Settings() {
  await requireUser();
  const t = await getT();
  return (
    <>
      <PageHead title={t("Settings", "सेटिंग")} text={t("Language and theme are in the top bar.", "भाषा और थीम ऊपर की पट्टी में हैं।")} />
      <div className="grid items-start gap-5 md:grid-cols-2">
        <section className="part"><h2>{t("Change password", "पासवर्ड बदलें")}</h2><ActionForm action={changePassword} submit={t("Change password", "पासवर्ड बदलें")}><Password name="current" label={t("Current password", "मौजूदा पासवर्ड")} /><Password name="password" label={t("New password", "नया पासवर्ड")} help={t("8 or more characters", "8 या ज़्यादा अक्षर")} isNew /></ActionForm></section>
        <div className="space-y-9">
          <section className="part"><h2>{t("Devices", "डिवाइस")}</h2><p className="mb-3 text-soft">{t("Used a college computer? End every login.", "कॉलेज के कंप्यूटर पर चलाया था? हर जगह से लॉग आउट करें।")}</p><ActionButton action={logoutEverywhere}>{t("Log out everywhere", "हर जगह से लॉग आउट")}</ActionButton></section>
          <section className="part"><h2>{t("Your data", "आपका डेटा")}</h2><p className="mb-3 text-soft">{t("Everything we saved about you, as one file.", "आपके बारे में सेव सब कुछ, एक फ़ाइल में।")}</p><a className="btn-quiet" href="/api/export" download>{t("Download my data", "मेरा डेटा डाउनलोड करें")}</a></section>
        </div>
        <details className="part md:col-span-2"><summary className="text-xl font-bold text-bad">{t("Delete my account", "मेरा खाता मिटाएँ")}</summary><p className="mt-3">{t("Your skills, results, roadmap, quizzes and batches will be deleted. This cannot be undone.", "आपके स्किल, नतीजे, रोडमैप, क्विज़ और बैच मिट जाएँगे। यह वापस नहीं होगा।")}</p>
          <div className="max-w-md"><ActionForm action={deleteAccount} submit={t("Delete my account for ever", "मेरा खाता हमेशा के लिए मिटाएँ")} quiet><Password name="confirm" label={t("Password", "पासवर्ड")} /></ActionForm></div></details>
      </div>
    </>
  );
}
