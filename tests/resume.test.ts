import { expect, it } from "vitest";
import { markResume, WEIGHTS } from "@/lib/resume";

const RESUME = `Asha Verma
asha@example.com | 98765 43210 | github.com/asha
Education
MCA, Example College
Technical Skills
Python, SQL, HTML, CSS, JavaScript, React, Git, Excel, Java, Linux
Projects
Library App
Built with React and SQL, used by 200 students
Expense Tracker
Python script, saved 30% time
Internship
Web intern at Example Shop
Certifications: Python basics
`;

it("has weights that add up to 100", () => expect(Object.values(WEIGHTS).reduce((a, b) => a + b)).toBe(100));

it("marks a good resume and separates claimed from used skills", () => {
  const r = markResume(RESUME);
  expect(r.score).toBe(96); // everything except the length, one fifth of quality
  expect(r.tips).toEqual(["length"]);
  const by = Object.fromEntries(r.skills.map((s) => [s.id, s.evidence]));
  expect(by).toMatchObject({ react: "project", sql: "project", python: "project", html: "claimed", java: "claimed" });
  expect(r.projects).toContain("Library App");
});

it("gives an overall score that equals its categories", () => {
  for (const text of ["", "hello", RESUME]) {
    const r = markResume(text);
    expect(r.score).toBe(Math.round(r.categories.reduce((n, c) => n + (c.percent * c.weight) / 100, 0)));
  }
  expect(markResume("").score).toBe(0);
});

it("drops unknown skills suggested from outside", () => {
  expect(markResume("nothing here", ["react", "hacked"]).skills).toEqual([{ id: "react", evidence: "claimed" }]);
});
