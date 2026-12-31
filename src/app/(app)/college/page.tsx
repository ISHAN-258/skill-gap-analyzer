import type { Metadata } from "next";
import { createBatch, deleteBatch, joinBatch, leaveBatch } from "@/actions/learn";
import { ActionButton, ActionForm } from "@/components/form";
import { PageHead } from "@/components/ui";
import { SKILL } from "@/lib/data/skills";
import { getT } from "@/lib/prefs";
import { must, requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "College batch" };
type Batch = { batch_id: string; owner_id: string; batch_name: string; code: string };
type Totals = { members: number; analysed: number; average?: number; gaps?: { id: string; students: number }[] };

export default async function College() {
  const t = await getT();
  const { db, id } = await requireUser();
  const [all, member] = await Promise.all([db.from("batches").select("batch_id,owner_id,batch_name,code").order("batch_name"), db.from("batch_members").select("batch_id")]);
  const batches = must(all) as Batch[];
  const joined = new Set((must(member) as { batch_id: string }[]).map((m) => m.batch_id));
  const own = await Promise.all(batches.filter((b) => b.owner_id === id).map(async (b) => {
    const { data, error } = await db.rpc("batch_report", { p_batch: b.batch_id });
    if (error) throw new Error(`Database: ${error.code}`);
    return { ...b, totals: data as Totals };
  }));
  return (
    <>
      <PageHead title={t("College batch", "कॉलेज बैच")} text={t("A teacher creates a batch and shares its code. The teacher sees totals only, and only from 5 students up.", "टीचर बैच बनाकर कोड देता है। टीचर को सिर्फ़ जोड़ दिखता है, वह भी 5 छात्रों से।")} />
      <div className="grid items-start gap-5 md:grid-cols-2">
        <section className="part"><h2>{t("Join a batch", "बैच में जुड़ें")}</h2><p className="text-soft">{t("Your name and own result are never shown to the teacher.", "आपका नाम और नतीजा टीचर को कभी नहीं दिखता।")}</p>
          <ActionForm action={joinBatch} submit={t("Join this batch", "इस बैच में जुड़ें")} className="mt-3"><label className="font-semibold">{t("Batch code", "बैच कोड")}<input className="field uppercase" name="code" maxLength={12} autoComplete="off" required /></label></ActionForm>
          <ul>{batches.filter((b) => joined.has(b.batch_id)).map((b) => <li key={b.batch_id} className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3"><b className="break-words">{b.batch_name}</b><ActionButton className="btn-text" action={leaveBatch.bind(null, b.batch_id)} label={`${t("Leave", "छोड़ें")} ${b.batch_name}`}>{t("Leave", "छोड़ें")}</ActionButton></li>)}</ul></section>
        <section className="part"><h2>{t("Create a batch", "बैच बनाएँ")}</h2><p className="text-soft">{t("For teachers and placement cells.", "टीचर और प्लेसमेंट सेल के लिए।")}</p>
          <ActionForm action={createBatch} submit={t("Create batch", "बैच बनाएँ")} className="mt-3" quiet><label className="font-semibold">{t("Batch name", "बैच का नाम")}<input className="field" name="name" maxLength={80} placeholder="MCA 3rd semester" required /></label></ActionForm></section>
      </div>
      {own.map((b) => (
        <section key={b.batch_id} className="part mt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="break-words">{b.batch_name}</h2><p>{t("Code", "कोड")}: <b className="text-lg tracking-wider select-all">{b.code}</b></p></div>
          <p className="text-soft">{t("Students joined", "जुड़े छात्र")}: {b.totals.members}. {t("With a result", "नतीजे वाले")}: {b.totals.analysed}.</p>
          {!b.totals.gaps ? <p className="mt-3 font-semibold">{t("Totals appear when 5 students have a result.", "5 छात्रों का नतीजा आने पर जोड़ दिखेगा।")}</p> : <>
            <p className="mt-3 font-semibold">{t("Average match", "औसत मिलान")}: {b.totals.average}%</p>
            <h3 className="mt-4">{t("Skills most often missing", "सबसे ज़्यादा छूटे स्किल")}</h3>
            {b.totals.gaps.length ? <ul className="mt-2 space-y-3">{b.totals.gaps.filter((g) => SKILL[g.id]).map((g) => <li key={g.id}><div className="flex justify-between"><span>{SKILL[g.id].name}</span><span>{g.students}/{b.totals.analysed}</span></div><progress max={b.totals.analysed} value={g.students} aria-label={`${SKILL[g.id].name}: ${g.students}`} /></li>)}</ul> : <p>{t("No skill is missing for 2 or more students.", "2 या ज़्यादा छात्रों में कोई एक कमी नहीं है।")}</p>}</>}
          <div className="mt-4"><ActionButton className="btn-text" action={deleteBatch.bind(null, b.batch_id)} ask={t("Delete this batch? Students keep their accounts.", "यह बैच मिटाएँ? छात्रों के खाते बने रहेंगे।")}>{t("Delete batch", "बैच मिटाएँ")}</ActionButton></div>
        </section>
      ))}
    </>
  );
}
