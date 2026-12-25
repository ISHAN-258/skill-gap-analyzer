import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { recommend } from "@/lib/match";
import { getT } from "@/lib/prefs";
import { getSkills } from "@/lib/session";
import { Explorer } from "./explorer";

export const metadata: Metadata = { title: "Job explorer" };

export default async function Jobs({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const t = await getT();
  const { held } = await getSkills();
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.slice(0, 60) : "";
  const matches = held.length ? Object.fromEntries(recommend(held).map((r) => [r.role.id, r.match])) : {};
  return (
    <>
      <PageHead title={t("Job explorer", "जॉब खोजें")} text={t("Skill lists are made by hand as a guide.", "स्किल की सूचियाँ हाथ से बनी हैं, मदद के लिए।")}>
        <Link className="btn-quiet" href="/jobs/custom">{t("Paste a job description", "जॉब विवरण पेस्ट करें")}</Link>
      </PageHead>
      <Explorer key={query} matches={matches} query={query} />
    </>
  );
}
