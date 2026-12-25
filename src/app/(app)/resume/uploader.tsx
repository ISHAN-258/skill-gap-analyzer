"use client";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { confirmSkills, submitResume } from "@/actions/skills";
import type { State } from "@/actions/shared";
import { Message } from "@/components/form";
import { proofName } from "@/components/labels";
import { useT } from "@/components/lang";
import { SKILL } from "@/lib/data/skills";
import { readResume } from "@/lib/reader";
import type { Report } from "@/lib/resume";

export function Uploader({ ai }: { ai: boolean }) {
  const t = useT();
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [busy, setBusy] = useState("");
  const [state, setState] = useState<State>({});
  const [found, setFound] = useState<Report["skills"] | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [useAi, setUseAi] = useState(false);
  const [over, setOver] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, start] = useTransition();

  async function take(file?: File) {
    if (!file || busy) return;
    setState({});
    setFound(null);
    setSaved(false);
    try {
      const text = await readResume(file, setBusy, t);
      setBusy(t("Marking…", "अंक दिए जा रहे हैं…"));
      const out = await submitResume({ text, fileName: file.name, ai: useAi });
      if ("error" in out) return setState(out);
      setFound(out.report.skills);
      setPicked(out.report.skills.map((s) => s.id));
      if (useAi && !out.usedAi) setState({ ok: t("AI was not available, so the fixed rules were used.", "AI नहीं मिला, इसलिए तय नियमों से जाँचा गया।") });
      setTimeout(() => heading.current?.focus());
    } catch (e) {
      setState({ error: e instanceof Error ? e.message : t("This file could not be read.", "यह फ़ाइल नहीं पढ़ी जा सकी।") });
    } finally {
      setBusy("");
      if (input.current) input.current.value = "";
    }
  }
  const save = () => start(async () => {
    const out = await confirmSkills(picked);
    setState(out);
    if (out.ok) { setFound(null); setSaved(true); }
  });

  return (
    <section className="card" aria-labelledby="up">
      <h2 id="up">{t("Upload your resume", "अपना रिज़्यूमे दें")}</h2>
      <div onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }}
        className={`mt-3 rounded-xl border-2 border-dashed p-6 text-center ${over ? "border-brand bg-tint" : "border-line"}`}>
        <button className="btn" disabled={Boolean(busy)} onClick={() => input.current?.click()}>{t("Choose file", "फ़ाइल चुनें")}</button>
        <p className="mt-2 hidden sm:block">{t("or drop it here", "या यहाँ छोड़ें")}</p>
        <p className="mt-2 text-soft">{t("PDF, DOCX, JPG, PNG or WebP, up to 10 MB. A LinkedIn profile saved as PDF works too. The file stays on your device.", "PDF, DOCX, JPG, PNG या WebP, 10 MB तक। LinkedIn प्रोफ़ाइल की PDF भी चलेगी। फ़ाइल आपके डिवाइस पर ही रहती है।")}</p>
        <input ref={input} type="file" aria-label={t("Resume file", "रिज़्यूमे फ़ाइल")} className="hidden" accept=".pdf,.docx,image/jpeg,image/png,image/webp" onChange={(e) => take(e.target.files?.[0])} />
      </div>
      {ai && <label className="mt-3 flex items-start gap-3"><input type="checkbox" className="mt-1 size-5 shrink-0 accent-brand" checked={useAi} onChange={(e) => setUseAi(e.target.checked)} /><span>{t("Also use AI to find skills. Sends the text to Google Gemini without email, phone and links.", "स्किल खोजने में AI भी लें। टेक्स्ट बिना ईमेल, फ़ोन और लिंक के Google Gemini को जाएगा।")}</span></label>}
      {busy && <div role="status" className="mt-4 font-semibold"><progress className="animate-pulse" aria-hidden="true" /><p className="mt-2">{busy}</p></div>}
      <Message state={state} />
      {found && (
        <div className="mt-5 border-t border-line pt-5">
          <h3 ref={heading} tabIndex={-1} className="text-lg outline-none">{found.length ? t(`${found.length} skills found. Is this right?`, `${found.length} स्किल मिले। क्या यह सही है?`) : t("No known skills were found", "कोई जाना हुआ स्किल नहीं मिला")}</h3>
          <p className="text-soft">{found.length ? t("Untick anything that is wrong. You can add missed skills below.", "जो गलत हो उसका टिक हटाएँ। छूटे स्किल नीचे जोड़ सकते हैं।") : t("Add your skills by hand below.", "नीचे खुद स्किल जोड़ें।")}</p>
          {found.length > 0 && <>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">{found.map((s) => (
              <li key={s.id}><label className="flex min-h-12 items-center gap-3 rounded-lg border border-line px-3"><input type="checkbox" className="size-5 accent-brand" checked={picked.includes(s.id)} onChange={() => setPicked(picked.includes(s.id) ? picked.filter((x) => x !== s.id) : [...picked, s.id])} /><span className="grow font-medium">{SKILL[s.id].name}</span><span className="text-soft">{proofName(t, s.evidence)}</span></label></li>
            ))}</ul>
            <button className="btn mt-4 w-full" disabled={saving} onClick={save}>{saving ? t("Saving…", "सेव हो रहा है…") : t("Save these skills", "ये स्किल सेव करें")}</button>
          </>}
        </div>
      )}
      {saved && <Link className="btn mt-3" href="/jobs">{t("Choose a job", "जॉब चुनें")}</Link>}
    </section>
  );
}
