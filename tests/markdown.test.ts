import { expect, it } from "vitest";
import { toMarkdown } from "@/lib/markdown";
import { pdfLines } from "@/lib/reader";
import { markResume, splitSections } from "@/lib/resume";

it("turns resume lines into Markdown with headings and lists", () => {
  const md = toMarkdown([
    { text: "Asha Verma", size: 20 }, { text: "asha@example.com", size: 10 }, { text: "TECHNICAL  SKILLS", size: 13 },
    { text: "● Python, SQL", size: 10 }, { text: "•", size: 10 }, { text: "React and Git", size: 10 }, { text: "Projects:", size: 13 },
    { text: "Library App", size: 12 }, { text: "- Built with React and SQL for the college library", size: 10 }, { text: "Certifications: Python basics", size: 10 },
  ]);
  expect(md).toBe("# Asha Verma\n\nasha@example.com\n\n## TECHNICAL SKILLS\n\n- Python, SQL\n- React and Git\n\n## Projects\n\n### Library App\n- Built with React and SQL for the college library\n\n## Certifications\n\nPython basics");
  expect(splitSections(md).projects).toEqual(["Library App", "- Built with React and SQL for the college library"]);
  expect(markResume(md).projects).toEqual(["Library App"]);
});

it("keeps words whole and splits lines of a PDF page", () => {
  const at = (str: string, x: number, y: number, width: number, hasEOL = false) => ({ str, transform: [1, 0, 0, 1, x, y], width, height: 10, hasEOL });
  expect(pdfLines([at("Java", 0, 100, 20), at("Script", 20.2, 100, 28), at("React", 54, 100, 25, true), at("Git", 0, 85, 12), at("SQL", 0, 70, 15)]).map((l) => l.text))
    .toEqual(["JavaScript React", "Git", "SQL"]);
});

it("gives empty text for an empty file and does not lose symbols", () => {
  expect(toMarkdown([])).toBe("");
  expect(toMarkdown([{ text: "x@y.in" }, { text: "C++, C#, Node.js" }])).toBe("x@y.in\nC++, C#, Node.js");
});
