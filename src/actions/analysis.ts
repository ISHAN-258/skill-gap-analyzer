"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ROLE, type Req } from "@/lib/data/roles";
import { SKILL } from "@/lib/data/skills";
import { analyse, orderGaps, readJobDescription, recommend, type Held } from "@/lib/match";
import { getCurrentAnalysis, getSkills, must, requireUser, underLimit, type Analysis } from "@/lib/session";
import { run, Say, tooMany, type State } from "./shared";

const refresh = () => revalidatePath("/", "layout");
const uuid = z.uuid();

async function insertAnalysis(title: string, needs: Req[], role: string | null, held: Held[]) {
  const { db, id } = await requireUser();
  const result = analyse(held, needs);
  const pick = (status: string) => result.items.filter((i) => i.status === status).map((i) => i.id);
  const [row] = must(await db.from("analysis_results").insert({
    user_id: id, role_id: role, job_title: title, requirements: needs, match_percent: result.match, ready_percent: result.ready,
    gap_details: { items: result.items, matched: pick("matched"), partial: pick("partial"), missing: pick("missing") },
  }).select("analysis_id")) as { analysis_id: string }[];
  const gaps = orderGaps(result.items);
  const roles = recommend(held).slice(0, 3);
  must(await db.from("recommendations").insert([
    ...roles.map((r) => ({ analysis_id: row.analysis_id, rec_type: "role", details: `${r.role.name}: ${r.match}%` })),
    ...gaps.slice(0, 3).map((g) => ({ analysis_id: row.analysis_id, rec_type: "improvement", details: `${SKILL[g.id].name}: ${SKILL[g.id].project}` })),
  ]).select("recommendation_id"));
  return { id: row.analysis_id, gaps };
}

/** Saves the result, makes its roadmap and turns it into the current target. */
async function begin(title: string, needs: Req[], role: string | null, noSkills: string): Promise<never> {
  const { db, id } = await requireUser();
  const { held } = await getSkills();
  if (!held.length) throw new Say(noSkills);
  const made = await insertAnalysis(title, needs, role, held);
  const steps = [
    ...made.gaps.map((g) => ({ skill_id: g.id, guidance: SKILL[g.id].project })),
    { skill_id: null, guidance: "portfolio" },
    { skill_id: null, guidance: "interview" },
  ].map((s, i) => ({ ...s, analysis_id: made.id, sequence_no: i + 1 }));
  must(await db.from("roadmap_steps").insert(steps).select("step_id"));
  must(await db.from("profiles").update({ current_analysis: made.id }).eq("user_id", id).select("user_id"));
  refresh();
  return redirect("/gap");
}

async function limit(t: Parameters<typeof tooMany>[0]) {
  const { id } = await requireUser();
  if (!(await underLimit("analysis", id, 60, 3600))) throw tooMany(t);
}

export async function startRole(_: State, form: FormData): Promise<State> {
  return run(async (t) => {
    const role = Object.hasOwn(ROLE, String(form.get("role"))) ? ROLE[String(form.get("role"))] : null;
    if (!role) throw new Say(t("Choose a job from the list.", "सूची से जॉब चुनें।"));
    await limit(t);
    return begin(role.name, role.needs, role.id, t("Add your skills first, from a resume or by hand.", "पहले अपने स्किल जोड़ें, रिज़्यूमे से या खुद।"));
  });
}

export async function startDescription(_: State, form: FormData): Promise<State> {
  return run(async (t) => {
    const text = String(form.get("text") ?? "");
    const title = String(form.get("title") ?? "").replace(/\s+/g, " ").trim().slice(0, 80) || t("Pasted job", "पेस्ट की गई जॉब");
    if (text.length > 15_000) throw new Say(t("This text is too long. Paste only the job description.", "यह बहुत लंबा है। सिर्फ़ जॉब का विवरण पेस्ट करें।"));
    const needs = readJobDescription(text);
    if (needs.length < 2) throw new Say(t("Fewer than 2 known skills were found. Paste the full job description.", "2 से कम स्किल मिले। जॉब का पूरा विवरण पेस्ट करें।"));
    await limit(t);
    return begin(title, needs, null, t("Add your skills first, from a resume or by hand.", "पहले अपने स्किल जोड़ें, रिज़्यूमे से या खुद।"));
  });
}

/** Starts again from the requirements kept in an older result. */
export async function reuseAnalysis(analysis: string): Promise<State> {
  return run(async (t) => {
    const { db } = await requireUser();
    const [old] = must(await db.from("analysis_results").select("*").eq("analysis_id", uuid.parse(analysis))) as Analysis[];
    if (!old) throw new Say(t("This result was not found.", "यह नतीजा नहीं मिला।"));
    await limit(t);
    return begin(old.job_title, old.requirements, old.role_id, t("Add your skills first.", "पहले अपने स्किल जोड़ें।"));
  });
}

export async function saveToday(): Promise<State> {
  return run(async (t) => {
    const now = await getCurrentAnalysis();
    if (!now) throw new Say(t("Choose a job first.", "पहले जॉब चुनें।"));
    await limit(t);
    await insertAnalysis(now.job_title, now.requirements, now.role_id, (await getSkills()).held);
    refresh();
    return { ok: t("Saved. See Saved Analyses for your progress.", "सेव हो गया। प्रगति Saved Analyses में देखें।") };
  });
}

export async function deleteAnalysis(analysis: string): Promise<State> {
  return run(async () => {
    const { db, id, profile } = await requireUser();
    must(await db.from("analysis_results").delete().eq("user_id", id).eq("analysis_id", uuid.parse(analysis)).select("analysis_id"));
    if (profile.current_analysis === analysis) must(await db.from("profiles").update({ current_analysis: null }).eq("user_id", id).select("user_id"));
    refresh();
    return {};
  });
}

/** A learnt skill goes into the user's skills, so the gap and the roadmap always agree. */
export async function setStep(step: string, done: boolean): Promise<State> {
  return run(async () => {
    const { db, id } = await requireUser();
    const [row] = must(await db.from("roadmap_steps").select("step_id,skill_id").eq("step_id", uuid.parse(step))) as { skill_id: string | null }[];
    if (!row) return {};
    if (!row.skill_id) {
      must(await db.from("roadmap_steps").update({ done_at: done ? new Date().toISOString() : null }).eq("step_id", step).select("step_id"));
    } else {
      const old = (await getSkills()).rows.find((r) => r.skill_id === row.skill_id);
      if (done && old) must(await db.from("user_skill").update({ proficiency: "intermediate" }).eq("user_id", id).eq("skill_id", row.skill_id).select("skill_id"));
      else if (done) must(await db.from("user_skill").insert({ user_id: id, skill_id: row.skill_id, source: "roadmap", proficiency: "intermediate" }).select("skill_id"));
      else if (old?.source === "roadmap") must(await db.from("user_skill").delete().eq("user_id", id).eq("skill_id", row.skill_id).select("skill_id"));
      else if (old) must(await db.from("user_skill").update({ proficiency: "beginner" }).eq("user_id", id).eq("skill_id", row.skill_id).select("skill_id"));
    }
    refresh();
    return {};
  });
}

export async function savePlan(_: State, form: FormData): Promise<State> {
  return run(async (t) => {
    const { db, id } = await requireUser();
    const today = new Date().toISOString().slice(0, 10);
    const out = z.object({
      hours_per_day: z.coerce.number().min(0.5).max(12), pace: z.enum(["slow", "normal", "fast"]), style: z.enum(["read", "build"]),
      deadline: z.union([z.literal("").transform(() => null), z.iso.date().refine((d) => d > today)]),
    }).safeParse(Object.fromEntries(form));
    if (!out.success) throw new Say(t("Use 0.5 to 12 hours a day and a future date.", "रोज़ 0.5 से 12 घंटे और आगे की तारीख चुनें।"));
    must(await db.from("profiles").update(out.data).eq("user_id", id).select("user_id"));
    refresh();
    return { ok: t("Plan updated.", "प्लान बदल गया।") };
  });
}
