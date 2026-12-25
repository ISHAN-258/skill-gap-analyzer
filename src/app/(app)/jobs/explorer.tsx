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
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((r) => (
            <li key={r.id} className="card flex flex-col">
              <h2><Link className="hover:underline" href={`/jobs/${r.id}`}>{r.name}</Link></h2>
              <p className="text-soft">{r.category}, {r.level.toLowerCase()}</p>
              <p className="mt-2">{r.about}</p>
              <p className="mt-3 flex flex-wrap gap-1.5">{r.needs.slice(0, 4).map((n) => <span key={n.id} className="tag">{SKILL[n.id].name}</span>)}</p>
              {r.id in matches && <p className="mt-3 font-semibold">{t("Your match", "आपका मिलान")}: {Math.round(matches[r.id])}%</p>}
              <ActionForm action={startRole} submit={t("Analyze my gap", "मेरी कमी देखें")} className="mt-auto"><input type="hidden" name="role" value={r.id} /></ActionForm>
            </li>
          ))}
        </ul>
      ) : <div className="card py-12 text-center"><h2>{t("No job fits this search", "इस खोज से कोई जॉब नहीं मिली")}</h2><p className="text-soft">{t("Clear a filter, or paste a job description instead.", "फ़िल्टर हटाएँ, या जॉब का विवरण पेस्ट करें।")}</p></div>}
    </>
  );
}
