"use client";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { submitQuiz, type QuizResult } from "@/actions/learn";
import { useT } from "@/components/lang";

export function Quiz({ skill, questions: fresh, url }: { skill: string; questions: { q: string; options: string[] }[]; url: string }) {
  const t = useT();
  const [questions] = useState(fresh); // the page reloads after marking; keep the order the user saw
  const [answers, setAnswers] = useState<string[]>(() => questions.map(() => ""));
  const [result, setResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const top = useRef<HTMLDivElement>(null);
  const send = () => start(async () => {
    setError("");
    const out = await submitQuiz(skill, answers);
    if ("error" in out) return setError(out.error);
    setResult(out);
    setTimeout(() => top.current?.focus());
  });
  return (
    <div className="space-y-5">
      {result && (
        <div ref={top} tabIndex={-1} className="card scroll-mt-20 outline-none" role="status">
          <h2 className={result.passed ? "text-good" : "text-warn"}>{result.passed ? t("Passed", "पास") : t("Not passed yet", "अभी पास नहीं")}: {result.score}/{result.total}</h2>
          <p>{result.passed ? t("This skill now counts in full towards job readiness.", "यह स्किल अब तैयारी में पूरा गिना जाएगा।") : t("Study the marked questions and try again.", "निशान वाले सवाल पढ़कर दोबारा कोशिश करें।")}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {result.passed ? <Link className="btn" href="/practice">{t("More quizzes", "और क्विज़")}</Link> : <><a className="btn" href={url} target="_blank" rel="noopener noreferrer">{t("Study this skill", "यह स्किल पढ़ें")}</a><button className="btn-quiet" onClick={() => { setResult(null); setAnswers(questions.map(() => "")); }}>{t("Try again", "दोबारा")}</button></>}
            <Link className="btn-quiet" href="/gap">{t("See my gap", "मेरी कमी देखें")}</Link>
          </div>
        </div>
      )}
      <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); send(); }}>
        {questions.map((q, i) => (
          <fieldset key={q.q} className="card" disabled={Boolean(result) || busy}>
            <legend className="float-left mb-3 w-full text-lg font-bold">{i + 1}. {q.q}</legend>
            {result && <p className={`clear-both mb-2 font-semibold ${result.wrong.includes(i) ? "text-bad" : "text-good"}`}>{result.wrong.includes(i) ? t("Wrong", "गलत") : t("Right", "सही")}</p>}
            <div className="clear-both grid gap-2">{q.options.map((o) => (
              <label key={o} className="flex min-h-12 items-center gap-3 rounded-lg border border-line px-3 py-2 has-checked:border-brand has-checked:bg-tint"><input type="radio" className="size-5 shrink-0 accent-brand" name={`q${i}`} checked={answers[i] === o} onChange={() => setAnswers(answers.map((a, n) => (n === i ? o : a)))} /><span className="min-w-0 break-words">{o}</span></label>
            ))}</div>
          </fieldset>
        ))}
        {error && <p role="alert" className="font-semibold text-bad">{error}</p>}
        {!result && <button className="btn w-full" disabled={busy}>{busy ? t("Checking…", "जाँच हो रही है…") : t("Check answers", "जवाब जाँचें")}</button>}
      </form>
    </div>
  );
}
