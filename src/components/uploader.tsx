"use client";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { analyseOpen } from "@/actions/open";
import { confirmSkills, submitResume } from "@/actions/skills";
import type { State } from "@/actions/shared";
import type { AiProblem } from "@/lib/ai";
import { SKILL } from "@/lib/data/skills";
import type { T } from "@/lib/i18n";
import { readResume, readText } from "@/lib/reader";
import type { Report } from "@/lib/resume";
import { SAMPLE_RESUME } from "@/lib/sample";
import { Message } from "./form";
import { Icon } from "./icon";
import { proofName } from "./labels";
import { useT } from "./lang";

const why = (t: T, p: AiProblem) => ({
  off: t("Gemini is not set up on this site yet", "इस साइट पर Gemini अभी चालू नहीं है"),
  key: t("Google did not accept the Gemini key. The site owner should check GEMINI_API_KEY in Vercel", "Google ने Gemini की key नहीं मानी। साइट का मालिक Vercel में GEMINI_API_KEY जाँचे"),
  limit: t("Gemini's free limit is used up for now", "Gemini की मुफ़्त सीमा अभी पूरी हो गई है"),
  down: t("Gemini did not answer", "Gemini ने जवाब नहीं दिया"),
})[p] + t(". This result comes from the site's own rules.", "। यह नतीजा साइट के अपने नियमों से है।");

/** Upload, Markdown, analysis. With an account the result is saved; `onReport` is for the page that needs no login. */
export function Uploader({ ai, onReport }: { ai: boolean; onReport?: (report: Report, fileName: string) => void }) {
  const t = useT();
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [stage, setStage] = useState(0); // 0 nothing yet, 1 reading, 2 analysing, 3 done
  const [busy, setBusy] = useState("");
  const [state, setState] = useState<State>({});
  const [note, setNote] = useState("");
  const [markdown, setMarkdown] = useState("");
  const [found, setFound] = useState<Report["skills"] | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [useAi, setUseAi] = useState(ai);
  const [over, setOver] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, start] = useTransition();

  async function take(file?: File | { name: string; text: string }) {
    if (!file || busy) return;
    setState({}); setNote(""); setFound(null); setSaved(false); setMarkdown(""); setStage(1);
    try {
      const text = "text" in file && typeof file.text === "string" ? readText(file.text) : await readResume(file as File, setBusy, t);
      setMarkdown(text);
      setStage(2);
      setBusy(useAi ? t("Gemini is reading your resume…", "Gemini रिज़्यूमे पढ़ रहा है…") : t("Checking your resume…", "रिज़्यूमे जाँचा जा रहा है…"));
      const sent = { text, fileName: file.name, ai: useAi };
      const out = onReport ? await analyseOpen(sent) : await submitResume(sent);
      if ("error" in out) { setStage(0); return setState(out); }
      setStage(3);
      if (out.aiProblem) setNote(why(t, out.aiProblem));
      if (onReport) return onReport(out.report, file.name);
      setFound(out.report.skills);
      setPicked(out.report.skills.map((s) => s.id));
      setTimeout(() => heading.current?.focus());
    } catch (e) {
      setStage(0);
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
  function download() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([markdown], { type: "text/markdown" }));
    link.download = "resume.md";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  const steps = [t("Read the file", "फ़ाइल पढ़ना"), t("Turn it into Markdown text", "Markdown टेक्स्ट बनाना"), useAi ? t("Analyse with Gemini", "Gemini से जाँचना") : t("Check with our rules", "नियमों से जाँचना")];
  const reached = stage === 1 ? 0 : stage === 2 ? 2 : 3;

  return (
    <section className="part" aria-labelledby="up">
      <h2 id="up">{t("Upload your resume", "अपना रिज़्यूमे दें")}</h2>
      <div onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }}
        className={`mt-4 rounded-2xl border-2 border-dashed px-4 py-8 text-center ${over ? "border-brand bg-tint" : "border-edge"}`}>
        <Icon name="upload" className="mx-auto size-12 text-brand-ink" />
        <p className="mt-2 hidden font-semibold sm:block">{t("Drag and drop your resume here, or", "रिज़्यूमे खींचकर यहाँ छोड़ें, या")}</p>
        <button className="btn mt-3 px-8" disabled={Boolean(busy)} onClick={() => input.current?.click()}>{t("Browse files", "फ़ाइल चुनें")}</button>
        <p className="mt-3 text-soft">{t("PDF, DOCX, JPG, PNG or WebP, up to 10 MB", "PDF, DOCX, JPG, PNG या WebP, 10 MB तक")}</p>
        <input ref={input} type="file" aria-label={t("Resume file", "रिज़्यूमे फ़ाइल")} className="hidden" accept=".pdf,.docx,image/jpeg,image/png,image/webp" onChange={(e) => take(e.target.files?.[0])} />
      </div>
      <details className="mt-4 rounded-xl border border-line px-4">
        <summary className="min-h-11 py-3 font-semibold">{t("No file? Paste the text or try a sample", "फ़ाइल नहीं है? टेक्स्ट पेस्ट करें या नमूना देखें")}</summary>
        <form className="pb-4" onSubmit={(e) => { e.preventDefault(); take({ name: t("Pasted text", "पेस्ट किया टेक्स्ट"), text: String(new FormData(e.currentTarget).get("resume") ?? "") }); }}>
          <label className="font-semibold">{t("Resume text", "रिज़्यूमे का टेक्स्ट")}<textarea className="field" name="resume" rows={6} maxLength={60000} /></label>
          <div className="mt-3 flex flex-wrap gap-2"><button className="btn-quiet" disabled={Boolean(busy)}>{t("Analyse this text", "यह टेक्स्ट जाँचें")}</button>
            {onReport && <button type="button" className="btn-quiet" disabled={Boolean(busy)} onClick={() => take({ name: t("Sample resume (made up)", "नमूना रिज़्यूमे (काल्पनिक)"), text: SAMPLE_RESUME })}>{t("Use a sample resume", "नमूना रिज़्यूमे लें")}</button>}</div>
        </form>
      </details>
      {ai && <label className="mt-4 flex items-start gap-3"><input type="checkbox" className="mt-1 size-5 shrink-0 accent-brand" checked={useAi} disabled={Boolean(busy)} onChange={(e) => setUseAi(e.target.checked)} /><span><b>{t("Analyse with Gemini", "Gemini से जाँचें")}</b><span className="block text-soft">{t("The text goes to Google without your email, phone and links. On a free key Google may use it to improve its products.", "टेक्स्ट ईमेल, फ़ोन और लिंक हटाकर Google को जाता है। मुफ़्त key पर Google इसे अपने प्रोडक्ट सुधारने में ले सकता है।")}</span></span></label>}
      {stage > 0 && <ol className="mt-5 grid gap-2 sm:grid-cols-3">{steps.map((s, i) => <li key={s} className={`flex items-center gap-2 rounded-xl border px-3 py-2 font-semibold ${i < reached ? "border-line text-good" : i === reached ? "border-brand bg-tint text-brand-ink" : "border-line text-soft"}`}>{i < reached ? <Icon name="check" /> : <span className="w-5 text-center">{i + 1}</span>}{s}</li>)}</ol>}
      {busy && <div role="status" className="mt-4 font-semibold"><div className="bone h-2.5 rounded-full bg-brand" aria-hidden="true" /><p className="mt-2">{busy}</p></div>}
      <Message state={state} />
      {note && <p role="status" className="mt-3 rounded-xl bg-warn-bg px-4 py-3 font-semibold text-warn">{note}</p>}
      {markdown && !busy && (
        <details className="mt-4 rounded-xl border border-line px-4">
          <summary className="py-3 font-semibold">{t("See the Markdown text made from your file", "आपकी फ़ाइल से बना Markdown टेक्स्ट देखें")}</summary>
          <pre className="max-h-96 overflow-auto rounded-lg bg-page p-4 text-base break-words whitespace-pre-wrap" tabIndex={0}>{markdown}</pre>
          <button className="btn-quiet my-3" onClick={download}><Icon name="down" />{t("Download .md file", ".md फ़ाइल डाउनलोड करें")}</button>
        </details>
      )}
      {found && (
        <div className="mt-5 border-t border-line pt-5">
          <h3 ref={heading} tabIndex={-1} className="text-lg outline-none">{found.length ? t(`${found.length} skills found. Is this right?`, `${found.length} स्किल मिले। क्या यह सही है?`) : t("No known skills were found", "कोई जाना हुआ स्किल नहीं मिला")}</h3>
          <p className="text-soft">{found.length ? t("Untick anything that is wrong. You can add missed skills below.", "जो गलत हो उसका टिक हटाएँ। छूटे स्किल नीचे जोड़ सकते हैं।") : t("Add your skills by hand below.", "नीचे खुद स्किल जोड़ें।")}</p>
          {found.length > 0 && <>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">{found.map((s) => (
              <li key={s.id}><label className="flex min-h-12 items-center gap-3 rounded-xl border border-line px-3 has-checked:border-brand has-checked:bg-tint"><input type="checkbox" className="size-5 accent-brand" checked={picked.includes(s.id)} onChange={() => setPicked(picked.includes(s.id) ? picked.filter((x) => x !== s.id) : [...picked, s.id])} /><span className="grow font-medium">{SKILL[s.id].name}</span><span className="text-soft">{proofName(t, s.evidence)}</span></label></li>
            ))}</ul>
            <button className="btn mt-4 w-full" disabled={saving} onClick={save}>{saving ? t("Saving…", "सेव हो रहा है…") : t("Save these skills", "ये स्किल सेव करें")}</button>
          </>}
        </div>
      )}
      {saved && <Link className="btn mt-3" href="/jobs">{t("Choose a job", "जॉब चुनें")}</Link>}
    </section>
  );
}

export function WhatWeRead() {
  const t = useT();
  const list = [t("Technical skills", "तकनीकी स्किल"), t("Projects", "प्रोजेक्ट"), t("Experience and internships", "अनुभव और इंटर्नशिप"), t("Education", "शिक्षा"), t("Certificates", "सर्टिफ़िकेट"), t("Contact details and length", "संपर्क और लंबाई")];
  return <section className="part"><h2>{t("What we analyse", "हम क्या जाँचते हैं")}</h2><ul className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">{list.map((x) => <li key={x} className="flex items-center gap-2"><Icon name="check" className="size-5 text-good" />{x}</li>)}</ul></section>;
}
