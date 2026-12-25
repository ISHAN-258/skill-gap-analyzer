"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { aiKey } from "@/lib/env";
import { aiSkills } from "@/lib/ai";
import { SKILL } from "@/lib/data/skills";
import { checkGithub, githubCode } from "@/lib/github";
import { normalise, type Evidence } from "@/lib/match";
import { markResume, type Report } from "@/lib/resume";
import { getSkills, must, requireUser, underLimit } from "@/lib/session";
import { run, Say, tooMany, type State } from "./shared";

const refresh = () => revalidatePath("/", "layout");

export async function addSkill(_: State, form: FormData): Promise<State> {
  return run(async (t) => {
    const { db, id } = await requireUser();
    const typed = z.string().max(80).catch("").parse(form.get("skill"));
    const level = z.enum(["beginner", "intermediate", "advanced"]).catch("intermediate").parse(form.get("level"));
    if (!typed.trim()) throw new Say(t("Type a skill first.", "पहले कोई स्किल लिखें।"));
    const skill = normalise(typed);
    if (!skill) throw new Say(t("This skill is not in the list. Pick one from the suggestions.", "यह स्किल सूची में नहीं है। सुझावों में से चुनें।"));
    const { rows } = await getSkills();
    if (rows.some((r) => r.skill_id === skill)) return { ok: t(`${SKILL[skill].name} is already in your list.`, `${SKILL[skill].name} पहले से सूची में है।`) };
    must(await db.from("user_skill").insert({ user_id: id, skill_id: skill, proficiency: level, source: "manual" }).select("skill_id"));
    refresh();
    return { ok: t(`${SKILL[skill].name} added.`, `${SKILL[skill].name} जुड़ गया।`) };
  });
}

export async function removeSkill(skill: string): Promise<State> {
  return run(async () => {
    const { db, id } = await requireUser();
    must(await db.from("user_skill").delete().eq("user_id", id).eq("skill_id", String(skill)).select("skill_id"));
    refresh();
    return {};
  });
}

export async function setLevel(skill: string, level: string): Promise<State> {
  return run(async () => {
    const { db, id } = await requireUser();
    const proficiency = z.enum(["beginner", "intermediate", "advanced"]).parse(level);
    must(await db.from("user_skill").update({ proficiency }).eq("user_id", id).eq("skill_id", String(skill)).select("skill_id"));
    refresh();
    return {};
  });
}

/** Adds skills without lowering proof that is already there. */
async function addAll(list: { id: string; evidence: Evidence }[], source: "resume" | "github") {
  const { db, id } = await requireUser();
  const { rows } = await getSkills();
  const old = new Map(rows.map((r) => [r.skill_id, r]));
  const changes = list.filter((s) => SKILL[s.id] && (!old.has(s.id) || (s.evidence === "project" && old.get(s.id)!.evidence === "claimed")));
  if (changes.length) {
    must(await db.from("user_skill").upsert(changes.map((s) => ({
      user_id: id, skill_id: s.id, evidence: s.evidence,
      source: old.get(s.id)?.source ?? source, proficiency: old.get(s.id)?.proficiency ?? null,
    })), { onConflict: "user_id,skill_id" }).select("skill_id"));
  }
  refresh();
  return changes.length;
}

export async function submitResume(input: { text: string; fileName: string; ai: boolean }): Promise<{ error: string } | { report: Report; usedAi: boolean }> {
  return run(async (t) => {
    const { db, id } = await requireUser();
    const { text, fileName, ai } = z.object({ text: z.string().max(60_000), fileName: z.string().max(300), ai: z.boolean() }).parse(input);
    if (!(await underLimit("resume", id, 20, 3600))) throw tooMany(t);
    if ((text.match(/[A-Za-z]{2,}/g)?.length ?? 0) < 20) {
      throw new Say(t("Very little text could be read. Try the PDF, a clearer photo, or add skills by hand.", "बहुत कम टेक्स्ट पढ़ा गया। PDF या साफ़ फ़ोटो दें, या स्किल खुद जोड़ें।"));
    }
    const found = ai && aiKey() && (await underLimit("ai", id, 15, 86_400)) ? await aiSkills(text) : null;
    const report = markResume(text, found ?? []);
    // only the marks are saved, never the file or its text
    const file_name = fileName.replace(/[\u0000-\u001f]/g, "").slice(-120) || "resume";
    must(await db.from("resumes").insert({ user_id: id, file_name, score: report.score, report }).select("resume_id"));
    refresh();
    return { report, usedAi: found !== null };
  });
}

export async function confirmSkills(ids: string[]): Promise<State> {
  return run(async (t) => {
    const { db } = await requireUser();
    const picked = new Set(z.array(z.string().max(40)).max(100).parse(ids));
    const [last] = must(await db.from("resumes").select("report").order("uploaded_at", { ascending: false }).limit(1)) as { report: Report }[];
    const list = (last?.report.skills ?? []).filter((s) => picked.has(s.id));
    if (!list.length) throw new Say(t("Select at least one skill.", "कम से कम एक स्किल चुनें।"));
    await addAll(list, "resume");
    return { ok: t("Skills saved. Now choose a job.", "स्किल सेव हो गए। अब जॉब चुनें।") };
  });
}

export async function deleteResume(resume: string): Promise<State> {
  return run(async () => {
    const { db, id } = await requireUser();
    must(await db.from("resumes").delete().eq("user_id", id).eq("resume_id", z.uuid().parse(resume)).select("resume_id"));
    refresh();
    return {};
  });
}

export async function linkGithub(_: State, form: FormData): Promise<State> {
  return run(async (t) => {
    const { db, id } = await requireUser();
    const name = z.string().regex(/^[a-z\d](?:[a-z\d-]{0,38})$/i).safeParse(String(form.get("github") ?? "").trim());
    if (!name.success) throw new Say(t("Enter only the GitHub username.", "सिर्फ़ GitHub यूज़रनेम लिखें।"));
    if (!(await underLimit("github", id, 10, 3600))) throw tooMany(t);
    const result = await checkGithub(name.data, githubCode(id));
    if ("problem" in result) {
      throw new Say({
        missing: t("This GitHub user was not found.", "यह GitHub यूज़र नहीं मिला।"),
        code: t("The code is not in your GitHub bio yet. Add it, save, and check again.", "कोड अभी आपके GitHub bio में नहीं है। जोड़कर सेव करें, फिर दोबारा जाँचें।"),
        busy: t("GitHub is not answering now. Try again later.", "GitHub अभी जवाब नहीं दे रहा। बाद में कोशिश करें।"),
      }[result.problem]);
    }
    must(await db.from("profiles").update({ github_user: name.data }).eq("user_id", id).select("user_id"));
    await addAll(result.skills.map((s) => ({ id: s, evidence: "project" as const })), "github");
    return { ok: t(`Checked ${result.repos} of your own repositories and found ${result.skills.length} skills. You can remove the code from your bio.`,
      `आपके ${result.repos} रिपॉज़िटरी देखे और ${result.skills.length} स्किल मिले। अब bio से कोड हटा सकते हैं।`) };
  });
}
