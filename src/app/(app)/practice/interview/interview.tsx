"use client";
import { useState, useTransition } from "react";
import { interviewFeedback } from "@/actions/learn";
import { useT } from "@/components/lang";
import type { InterviewQuestion } from "@/lib/data/interview";

type Q = InterviewQuestion & { key: string; topic: string };

function One({ q, ai }: { q: Q; ai: boolean }) {
  const t = useT();
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState("");
  const [reply, setReply] = useState<{ good: string; improve: string } | null>(null);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const low = checked.toLowerCase();
  const check = () => {
    const short = answer.trim().length < 20;
    setError(short ? t("Write a longer answer first.", "पहले थोड़ा लंबा जवाब लिखें।") : "");
    if (!short) setChecked(answer);
  };
  const askAi = () => start(async () => {
    setError("");
    const out = await interviewFeedback(q.key, answer);
    if ("error" in out) setError(out.error);
    else setReply(out);
  });
  return (
    <section className="card">
      <p className="tag">{q.topic}</p>
      <h2 className="mt-2">{q.q}</h2>
      <label className="mt-4 block font-semibold">{t("Your answer, in English", "आपका जवाब, अंग्रेज़ी में")}<textarea className="field" rows={6} maxLength={3000} value={answer} onChange={(e) => setAnswer(e.target.value)} /></label>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn" onClick={check}>{t("Check my answer", "मेरा जवाब जाँचें")}</button>
        {ai && checked && <button className="btn-quiet" disabled={busy} onClick={askAi}>{busy ? t("Asking AI…", "AI से पूछ रहे हैं…") : t("Ask AI for feedback (sends it to Google)", "AI से राय लें (Google को जाएगा)")}</button>}
      </div>
      {error && <p role="alert" className="mt-3 font-semibold text-bad">{error}</p>}
      {checked && (
        <div className="mt-5" aria-live="polite"><h3>{t("A good answer covers", "अच्छे जवाब में ये बातें आती हैं")}</h3>
          <ul className="mt-2 space-y-1">{q.points.map((p) => {
            const hit = p.words.some((w) => low.includes(w));
            return <li key={p.text} className="flex justify-between gap-3 border-t border-line pt-1"><span>{p.text}</span><b className={hit ? "text-good" : "text-warn"}>{hit ? t("Found", "मिला") : t("Not found", "नहीं मिला")}</b></li>;
          })}</ul>
          <p className="mt-2 text-soft">{t("This looks for words, so judge the meaning yourself.", "यह सिर्फ़ शब्द खोजता है, मतलब खुद परखें।")}</p></div>
      )}
      {reply && <div className="mt-5 border-t border-line pt-4"><h3>{t("AI feedback, may be wrong", "AI की राय, गलत हो सकती है")}</h3><p className="mt-1"><b>{t("Good", "अच्छा")}:</b> {reply.good}</p><p><b>{t("Improve", "सुधारें")}:</b> {reply.improve}</p></div>}
    </section>
  );
}

export function Interview({ questions, ai }: { questions: Q[]; ai: boolean }) {
  const t = useT();
  const [at, setAt] = useState(0);
  return (
    <>
      <p className="mb-3 font-semibold" aria-live="polite">{t("Question", "सवाल")} {at + 1} / {questions.length}</p>
      <One key={questions[at].key} q={questions[at]} ai={ai} />
      <div className="mt-4 flex justify-between gap-3">
        <button className="btn-quiet" disabled={at === 0} onClick={() => setAt(at - 1)}>{t("Previous", "पिछला")}</button>
        <button className="btn-quiet" disabled={at === questions.length - 1} onClick={() => setAt(at + 1)}>{t("Next question", "अगला सवाल")}</button>
      </div>
    </>
  );
}
