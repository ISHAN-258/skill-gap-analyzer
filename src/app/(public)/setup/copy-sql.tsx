"use client";
import { useEffect, useState } from "react";
import { useT } from "@/components/lang";

/** Phones allow copying only right after a tap, so the text is fetched before it. */
export function CopySql() {
  const t = useT();
  const [sql, setSql] = useState("");
  const [note, setNote] = useState("");
  useEffect(() => { fetch("/setup.sql").then((r) => (r.ok ? r.text() : "")).then(setSql, () => {}); }, []);
  const copy = () => navigator.clipboard.writeText(sql).then(
    () => setNote(t("Copied. Paste it in Supabase, SQL Editor, and press Run.", "कॉपी हो गया। Supabase के SQL Editor में पेस्ट करके Run दबाएँ।")),
    () => setNote(t("Copying was blocked. Open the file and copy it by hand.", "कॉपी नहीं हुआ। फ़ाइल खोलकर खुद कॉपी करें।")));
  return (
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <button className="btn" disabled={!sql} onClick={copy}>{t("Copy SQL", "SQL कॉपी करें")}</button>
      <a className="link py-2" href="/setup.sql">{t("Open the file", "फ़ाइल खोलें")}</a>
      <p aria-live="polite" className="w-full font-semibold text-good">{note}</p>
    </div>
  );
}
