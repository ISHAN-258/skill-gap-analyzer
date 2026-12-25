"""Rule-based resume scoring and skill gap analysis."""
import re

from skills_data import JOBS, SKILLS


def _has(text, term):
    # "java" must not match "javascript"; "c++"-style symbols count as letters
    return re.search(rf"(?<![a-z0-9+#]){re.escape(term)}(?![a-z0-9+#])", text) is not None


def find_skills(text):
    low = re.sub(r"\s+", " ", text.lower())
    return sorted(name for name, data in SKILLS.items() if any(_has(low, a) for a in data[0]))


def score_resume(text):
    """Score out of 10 with a breakdown, so the student sees why."""
    low = text.lower()
    words = len(re.findall(r"[a-z]{2,}", low))
    skills = find_skills(text)
    checks = []

    def add(label, got, out_of, tip):
        checks.append({"label": label, "got": round(got, 1), "max": out_of,
                       "tip": "" if got >= out_of else tip})

    def section(*terms):
        return any(_has(low, t) for t in terms)

    email = bool(re.search(r"[\w.+-]+@[\w-]+\.\w+", low))
    phone = bool(re.search(r"(?<!\d)(\+?\d[\d\s-]{8,13}\d)(?!\d)", low))
    add("Contact details", 0.5 * email + 0.5 * phone, 1, "Add both email and phone number.")
    add("Education", 1 if section("education", "b.tech", "btech", "bca", "mca", "degree", "university", "college") else 0, 1, "Add an Education section.")
    add("Skills", min(len(skills) / 8, 1) * 3, 3, "List more of the technical skills you really have.")
    add("Projects", 1.5 if section("project", "projects") else 0, 1.5, "Add 2-3 projects with what you built.")
    add("Experience / Internship", 1 if section("experience", "internship", "intern") else 0, 1, "Add internship, freelance or volunteer work.")
    add("Profile links", 0.5 if section("github", "linkedin", "portfolio") else 0, 0.5, "Add GitHub or LinkedIn links.")
    numbers = len(re.findall(r"\d+\s?(?:%|\+|users|students|x\b)", low))
    add("Measurable results", min(numbers, 2) / 2, 1, "Show impact with numbers, e.g. 'cut load time by 30%'.")
    add("Length", 1 if 150 <= words <= 900 else 0.5 if words >= 80 else 0, 1, "Aim for about 150-900 words (1-2 pages).")

    return {"score": round(sum(c["got"] for c in checks), 1), "checks": checks, "skills": skills}


def gap_analysis(skills, job):
    required = JOBS[job]
    have = [s for s in required if s in skills]
    missing = sorted((s for s in required if s not in skills), key=lambda s: -required[s])
    match = round(100 * sum(required[s] for s in have) / sum(required.values()))

    phases, week = [], 1
    for level, title in ((3, "Must have"), (2, "Important"), (1, "Good to have")):
        steps = []
        for skill in (s for s in missing if required[s] == level):
            _, weeks, learn, project = SKILLS[skill]
            steps.append({"skill": skill, "from": week, "to": week + weeks - 1,
                          "learn": learn, "project": project})
            week += weeks
        if steps:
            phases.append({"title": title, "steps": steps})

    return {
        "job": job,
        "match": match,
        "have": have,
        "missing": [{"skill": s, "level": required[s]} for s in missing],
        "roadmap": phases,
        "total_weeks": week - 1,
    }
