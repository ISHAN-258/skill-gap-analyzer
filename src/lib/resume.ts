/** Marks a resume out of 100 with fixed, visible rules, and finds the skills in it. */
import { SKILL } from "./data/skills.ts";
import { countSkills, type Evidence } from "./match.ts";

type Section = "projects" | "experience" | "education" | "certifications" | "skills" | "other";
const HEADINGS: [Section, RegExp][] = [
  ["projects", /^(academic |personal |key |major |mini |my )*projects?( work| undertaken| details)?$/],
  ["experience", /^(work |professional |industry |internship )*(experience|internships?|employment( history)?|work history|volunteering)( details)?$/],
  ["education", /^(education(al)?|academic)( qualifications?| background| details| profile)?$|^qualifications?$/],
  ["certifications", /^(certifications?|certificates|courses|courses and certifications|certifications? and courses|licen[cs]es and certifications?)$/],
  ["skills", /^(technical |key |core |professional |soft )*(skills|skill set|technologies|tools|competencies)( and \w+)?$/],
  ["other", /^(summary|objective|career objective|profile|about( me)?|achievements|awards|hobbies|interests|languages|declaration|personal (details|information)|contact|references|extra ?-?curricular.*)$/],
];

/** Finds a section heading such as "Technical Skills" or "Certifications: Python basics". */
export function sectionOf(line: string): { key: Section; title: string; rest: string } | null {
  const [label, ...rest] = line.replace(/^#{1,6}\s+/, "").split(":");
  const head = label.toLowerCase().replace(/&/g, "and").replace(/[^a-z\s-]/g, "").replace(/\s+/g, " ").trim();
  const hit = head.length < 45 && HEADINGS.find(([, re]) => re.test(head));
  return hit ? { key: hit[0], title: label.trim(), rest: rest.join(":").trim() } : null;
}

export function splitSections(text: string): Record<Section, string[]> {
  const out: Record<Section, string[]> = { projects: [], experience: [], education: [], certifications: [], skills: [], other: [] };
  let now: Section = "other";
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const hit = sectionOf(line);
    if (hit) {
      now = hit.key;
      if (hit.rest) out[now].push(hit.rest);
    } else out[now].push(line.replace(/^#{1,6}\s+/, ""));
  }
  return out;
}

export type Category = { key: CategoryKey; percent: number; weight: number };
export type CategoryKey = "skills" | "projects" | "experience" | "education" | "certifications" | "quality";
export type TipKey = "skills" | "projects" | "projectTech" | "experience" | "education" | "certifications" | "email" | "phone" | "links" | "numbers" | "length";
export type Report = {
  score: number; categories: Category[]; strengths: TipKey[]; tips: TipKey[];
  skills: { id: string; evidence: Evidence }[]; projects: string[];
  /** What Gemini read, when it was used. It never changes the score, except by finding more skills. */
  ai?: AiNotes;
};
export type AiNotes = {
  summary: string; projects: string[]; experience: string[]; education: string[]; certifications: string[];
  strengths: string[]; suggestions: string[]; otherSkills: string[];
};

/** Marks for each category add up to 100. */
export const WEIGHTS: Record<CategoryKey, number> = { skills: 30, projects: 20, experience: 15, education: 10, certifications: 5, quality: 20 };

const has = (text: string, re: RegExp) => re.test(text);

export function markResume(text: string, extra: string[] = []): Report {
  const low = text.toLowerCase();
  const sections = splitSections(text);
  const work = [...sections.projects, ...sections.experience].join("\n");
  const used = countSkills(work);
  const ids = new Set([...countSkills(text).keys(), ...extra.filter((id) => SKILL[id])]);
  const skills = [...ids].map((id) => ({ id, evidence: (used.has(id) ? "project" : "claimed") as Evidence }));

  const words = low.match(/[a-z]{2,}/g)?.length ?? 0;
  const numbers = (low.match(/\d+(\.\d+)?\s?(%|\+|x\b|percent|users|students|customers|downloads|hours|members)/g) ?? []).length;
  const projectWords = countSkills(sections.projects.join("\n")).size;
  const checks: Record<TipKey, boolean> = {
    skills: ids.size >= 10,
    projects: sections.projects.length >= 2,
    projectTech: projectWords >= 2,
    experience: sections.experience.length > 0,
    education: sections.education.length > 0 || has(low, /\b(b\.?\s?tech|bca|mca|b\.?sc|m\.?sc|b\.?com|mba|bachelor|master of|diploma)\b/),
    certifications: sections.certifications.length > 0 || has(low, /\bcertifi(ed|cation|cate)/),
    email: has(low, /[\w.+-]+@[\w-]+\.[a-z]{2,}/),
    phone: has(low, /(?<!\d)\+?\d[\d\s-]{8,13}\d(?!\d)/),
    links: has(low, /github|linkedin|portfolio|https?:\/\//),
    numbers: numbers >= 2,
    length: words >= 150 && words <= 900,
  };
  const yes = (...k: TipKey[]) => Math.round((k.filter((x) => checks[x]).length / k.length) * 100);
  const percent: Record<CategoryKey, number> = {
    skills: Math.min(100, ids.size * 10),
    projects: yes("projects", "projectTech"),
    experience: yes("experience"),
    education: yes("education"),
    certifications: yes("certifications"),
    quality: yes("email", "phone", "links", "numbers", "length"),
  };
  const categories = (Object.keys(WEIGHTS) as CategoryKey[]).map((key) => ({ key, percent: percent[key], weight: WEIGHTS[key] }));
  const keys = Object.keys(checks) as TipKey[];
  return {
    score: Math.round(categories.reduce((n, c) => n + (c.percent * c.weight) / 100, 0)),
    categories,
    strengths: keys.filter((k) => checks[k]),
    tips: keys.filter((k) => !checks[k]),
    skills,
    projects: sections.projects.filter((l) => l.length < 90 && !/^[-•*▪]/.test(l)).slice(0, 6),
  };
}
