/** Turns the lines read from a resume into Markdown, so the marking rules and Gemini both get clean, ordered text. */
import { sectionOf } from "./resume.ts";

/** `size` is the font height when the file tells it; `bullet` is set when the file marks a list item. */
export type Line = { text: string; size?: number; bullet?: boolean };

const BULLET = /^(?:[•●▪■◦‣∙·➢➤✓\uf0b7\uf0a7*]\s*|[-–—]\s+)/;

export function toMarkdown(lines: Line[]): string {
  const clean = lines.map((l) => ({ ...l, text: l.text.replace(/\s+/g, " ").trim() })).filter((l) => l.text);
  // the size used for the most letters is the body text
  const letters = new Map<number, number>();
  for (const l of clean) if (l.size) letters.set(Math.round(l.size), (letters.get(Math.round(l.size)) ?? 0) + l.text.length);
  const body = [...letters].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0;

  const out: string[] = [];
  let wait = false; // a list sign alone on its line belongs to the next line
  clean.forEach((l, i) => {
    const bullet = wait || l.bullet || BULLET.test(l.text);
    const text = l.text.replace(BULLET, "").trim();
    wait = bullet && !text;
    if (!text) return;
    const head = bullet ? null : sectionOf(text);
    if (head) {
      out.push("", `## ${head.title}`, "");
      if (head.rest) out.push(head.rest);
    } else if (bullet) out.push(`- ${text}`);
    else if (i === 0 && text.length < 60 && !/[@:]/.test(text)) out.push(`# ${text}`, "");
    else if (body && l.size && l.size >= body * 1.15 && text.length < 80) out.push("", `### ${text}`);
    else out.push(text);
  });
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
