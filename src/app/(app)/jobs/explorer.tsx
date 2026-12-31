"use client";
import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { startRole } from "@/actions/analysis";
import { ActionForm } from "@/components/form";
import { useT } from "@/components/lang";
import { Tags } from "@/components/ui";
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
            <li key={r.id} data-job={r.id} className="part flex flex-col">
              <div className="flex items-start justify-between gap-3"><h2 className="text-lg"><Link className="hover:underline" href={`/jobs/${r.id}`}>{r.name}</Link></h2><span className="tag shrink-0">{r.category}</span></div>
              <p className="text-soft">{r.level}</p>
              <p className="mt-2 mb-3 grow">{r.about}</p>
              <Tags list={r.needs.filter((n) => n.weight === 3).map((n) => SKILL[n.id].name)} />
              {r.id in matches && <div className="mt-4"><p className="flex justify-between"><span className="text-soft">{t("Your match", "आपका मिलान")}</span><b>{Math.round(matches[r.id])}%</b></p><progress className="mt-1" max={100} value={matches[r.id]} aria-hidden="true" /></div>}
              <ActionForm action={startRole} submit={t("Analyze my gap", "मेरी कमी देखें")}><input type="hidden" name="role" value={r.id} /></ActionForm>
            </li>
          ))}
        </ul>
      ) : <div className="part py-8"><h2>{t("No job fits this search", "इस खोज से कोई जॉब नहीं मिली")}</h2><p className="text-soft">{t("Clear a filter, or paste a job description instead.", "फ़िल्टर हटाएँ, या जॉब का विवरण पेस्ट करें।")}</p></div>}
    </>
  );
}
