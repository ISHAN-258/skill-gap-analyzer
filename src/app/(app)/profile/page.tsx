import type { Metadata } from "next";
import { changeEmail, saveProfile } from "@/actions/auth";
import { deleteResume } from "@/actions/skills";
import { ActionButton, ActionForm, Password } from "@/components/form";
import { PageHead } from "@/components/ui";
import { showDate } from "@/lib/date";
import { getT } from "@/lib/prefs";
import { must, requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Profile" };

export default async function Profile() {
  const t = await getT();
  const { db, profile, email } = await requireUser();
  const [r, a] = await Promise.all([
    db.from("resumes").select("resume_id,file_name,score,uploaded_at").order("uploaded_at", { ascending: false }).limit(20),
    db.from("analysis_results").select("job_title").order("created_at", { ascending: false }).limit(50),
  ]);
  const resumes = must(r) as { resume_id: string; file_name: string; score: number; uploaded_at: string }[];
  const jobs = [...new Set((must(a) as { job_title: string }[]).map((x) => x.job_title))];
  return (
    <>
      <PageHead title={t("Profile", "प्रोफ़ाइल")} text={email} />
      <div className="grid items-start gap-5 md:grid-cols-2">
        <section className="part"><h2>{t("Your details", "आपकी जानकारी")}</h2><ActionForm action={saveProfile} submit={t("Save my details", "मेरी जानकारी सेव करें")} className="mt-3">
          <label className="font-semibold">{t("Full name", "पूरा नाम")}<input className="field" name="name" defaultValue={profile.full_name} maxLength={100} autoComplete="name" required /></label>
          <label className="mt-4 block font-semibold">{t("Education", "शिक्षा")}<input className="field" name="education" defaultValue={profile.education ?? ""} maxLength={150} placeholder="MCA, 3rd semester" /></label></ActionForm></section>
        <section className="part"><h2>{t("Change email", "ईमेल बदलें")}</h2><ActionForm action={changeEmail} submit={t("Send confirm link", "पक्का करने का लिंक भेजें")} className="mt-3" quiet>
          <label className="font-semibold">{t("New email", "नया ईमेल")}<input className="field" type="email" name="email" maxLength={254} autoComplete="email" required /></label><Password name="current" label={t("Your password", "आपका पासवर्ड")} /></ActionForm></section>
        <section className="part"><h2>{t("Resume history", "पुराने रिज़्यूमे")}</h2>{resumes.length ? <ul className="mt-2 divide-y divide-line">{resumes.map((x) => <li key={x.resume_id} className="flex flex-wrap items-center justify-between gap-2 py-2"><span className="min-w-0 break-all">{x.file_name}<span className="block text-soft">{x.score}/100, {showDate(x.uploaded_at)}</span></span><ActionButton className="btn-text" action={deleteResume.bind(null, x.resume_id)} label={`${t("Delete", "मिटाएँ")} ${x.file_name}`}>{t("Delete", "मिटाएँ")}</ActionButton></li>)}</ul> : <p className="mt-2 text-soft">{t("No resume yet.", "अभी कोई रिज़्यूमे नहीं।")}</p>}</section>
        <section className="part"><h2>{t("Target jobs", "चुनी हुई जॉब")}</h2>{jobs.length ? <ul className="mt-2 list-disc pl-5">{jobs.map((j) => <li key={j} className="break-words">{j}</li>)}</ul> : <p className="mt-2 text-soft">{t("No job chosen yet.", "अभी कोई जॉब नहीं चुनी।")}</p>}</section>
      </div>
    </>
  );
}
