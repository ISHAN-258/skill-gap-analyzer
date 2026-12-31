import type { Metadata } from "next";
import Link from "next/link";
import { saveToday } from "@/actions/analysis";
import { ActionButton } from "@/components/form";
import { GapView } from "@/components/gap-view";
import { Empty, PageHead } from "@/components/ui";
import { getT } from "@/lib/prefs";
import { ROLE } from "@/lib/data/roles";
import type { Report } from "@/lib/resume";
import { getCurrentAnalysis, getSkills, must, requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Skill gap" };

export default async function Gap() {
  const t = await getT();
  const { db, profile } = await requireUser();
  const [{ held }, current, resumes] = await Promise.all([getSkills(), getCurrentAnalysis(), db.from("resumes").select("report").order("uploaded_at", { ascending: false }).limit(1)]);
  const resume = (must(resumes) as { report: Report }[])[0]?.report;
  const title = t("Skill gap", "स्किल गैप");
  if (!held.length) return <><PageHead title={title} /><Empty title={t("Add your skills first", "पहले स्किल जोड़ें")} text={t("We need your skills to compare them with a job.", "जॉब से मिलाने के लिए आपके स्किल चाहिए।")} href="/resume" action={t("Add my skills", "मेरे स्किल जोड़ें")} /></>;
  if (!current) return <><PageHead title={title} /><Empty title={t("No job chosen yet", "अभी कोई जॉब नहीं चुनी")} text={t("Choose a job or paste a job description.", "जॉब चुनें या जॉब का विवरण पेस्ट करें।")} href="/jobs" action={t("See jobs", "जॉब देखें")} /></>;
  return (
    <>
      <PageHead title={t("Skill gap", "स्किल गैप")} text={current.job_title}>
        <Link className="btn-quiet" href="/jobs">{t("Change job", "जॉब बदलें")}</Link>
        <div><ActionButton action={saveToday} className="btn">{t("Save today's result", "आज का नतीजा सेव करें")}</ActionButton></div>
      </PageHead>
      <GapView name={current.job_title} held={held} needs={current.requirements} pace={profile.pace} resume={resume} certs={current.role_id ? ROLE[current.role_id]?.certs : undefined} />
      <Link className="btn mt-8 w-full sm:w-auto" href="/roadmap">{t("Open my roadmap", "मेरा रोडमैप खोलें")}</Link>
    </>
  );
}
