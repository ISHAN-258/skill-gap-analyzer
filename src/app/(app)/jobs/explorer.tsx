"use client";
import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { startRole } from "@/actions/analysis";
import { ActionForm } from "@/components/form";
import { useT } from "@/components/lang";
import { ROLES } from "@/lib/data/roles";
import { SKILL } from "@/lib/data/skills";

const unique = (list: string[]) => [...new Set(list)];

/** All roles are already in the page, so searching needs no request to the server. */
export function Explorer({ matches, query }: { matches: Record<string, number>; query: string }) {
  const t = useT();
  const [text, setText] = useState(query);
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");
  const find = useDeferredValue(text).trim().toLowerCase();
  const shown = ROLES.filter((r) => (!category || r.category === category) && (!level || r.level === level)
    && (!find || [r.name, r.about, r.category, ...r.needs.map((n) => SKILL[n.id].name)].join(" ").toLowerCase().includes(find)));
  return (
    <>
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <label className="font-semibold">{t("Search", "खोजें")}<input type="search" className="field" value={text} maxLength={60} onChange={(e) => setText(e.target.value)} placeholder={t("Job or skill", "जॉब या स्किल")} /></label>
        <label className="font-semibold">{t("Field", "क्षेत्र")}<select className="field" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">{t("All", "सभी")}</option>{unique(ROLES.map((r) => r.category)).map((c) => <option key={c}>{c}</option>)}</select></label>
        <label className="font-semibold">{t("Level", "स्तर")}<select className="field" value={level} onChange={(e) => setLevel(e.target.value)}><option value="">{t("All", "सभी")}</option>{unique(ROLES.map((r) => r.level)).map((c) => <option key={c}>{c}</option>)}</select></label>
      </div>
      <p className="sr-only" role="status">{shown.length} {t("jobs", "जॉब")}</p>
      {shown.length ? (
        <ul className="border-t-2 border-ink">
          {shown.map((r) => (
            <li key={r.id} data-job={r.id} className="grid gap-x-8 gap-y-2 border-b border-line py-5 md:grid-cols-[1fr_7rem_13rem] md:items-center">
              <div>
                <h2><Link className="hover:underline" href={`/jobs/${r.id}`}>{r.name}</Link></h2>
                <p>{r.about} <span className="text-soft">{r.category}, {r.level.toLowerCase()}.</span></p>
                <p className="text-soft">{t("Must have", "ज़रूरी")}: {r.needs.filter((n) => n.weight === 3).map((n) => SKILL[n.id].name).join(", ")}</p>
              </div>
              <p>{r.id in matches && <><b className="font-sign text-4xl leading-none font-semibold">{Math.round(matches[r.id])}%</b> <span className="text-soft md:block">{t("your match", "आपका मिलान")}</span></>}</p>
              <ActionForm action={startRole} submit={t("Analyze my gap", "मेरी कमी देखें")} className="[&_button]:mt-0"><input type="hidden" name="role" value={r.id} /></ActionForm>
            </li>
          ))}
        </ul>
      ) : <div className="part py-8"><h2>{t("No job fits this search", "इस खोज से कोई जॉब नहीं मिली")}</h2><p className="text-soft">{t("Clear a filter, or paste a job description instead.", "फ़िल्टर हटाएँ, या जॉब का विवरण पेस्ट करें।")}</p></div>}
    </>
  );
}
