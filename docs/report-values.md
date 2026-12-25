# Values for the blanks in the project report

Taken from the code. Where something was not checked, it says so.

## Technology

| Blank | Value |
| --- | --- |
| Framework | Next.js 16 (the report proposed 14, which is an old version) |
| Language | TypeScript 5.9 |
| Styling | Tailwind CSS 4 |
| Runtime | Node.js 22 |
| Supabase services used | Authentication and PostgreSQL with Row Level Security. File storage is not used |
| AI/NLP method | Rule-based keyword and synonym matching. Optional Google Gemini, only with the user's consent |
| OCR and PDF | Tesseract.js 5 and pdf.js 4, running in the browser |
| Live or mock data | Live processing. Only `/demo` and the home page picture use sample data, and both say so |
| Source of demand | Adzuna job search API, when keys are set. The ratings were removed because they had no source |

## Formulas

**Match percentage** = sum of (weight x score) / sum of weights x 100.
Score: 1 have, 0.5 related skill or declared beginner, 0 missing. Weight: 3, 2 or 1.

**Job readiness** = the same sum, with each score multiplied by its proof:
only listed 0.6, used in work 0.8, quiz passed 1.

**Resume score** out of 100: skills 30, projects 20, experience 15, education 10, certifications 5, quality 20.

## Functional requirements

FR-01 to FR-12 are all built.

## Test cases

Run in Chromium at 360 x 740 and 1366 x 768. Supabase itself was replaced by a local copy of its
login and data API on a real PostgreSQL 16 with `supabase/setup.sql`. Repeat them on the live site
before writing the results in the report.

| ID | Result seen |
| --- | --- |
| TC-01 Register | Account created, dashboard opens |
| TC-02 Empty fields | Browser stops the form, no account made |
| TC-03 Existing e-mail | Refused |
| TC-04 Valid login | Dashboard opens |
| TC-05 Wrong password | General error, no access |
| TC-06 Dashboard without login | Sent to login |
| TC-07 Permitted resume | Skills shown for PDF, scanned PDF, DOCX and photo |
| TC-08 Unsupported file | Refused |
| TC-09 Empty file | "This file is empty" |
| TC-10 Duplicate skill | Kept once |
| TC-11 Analyse without skills | Asked to add skills |
| TC-12 No role | A role button is always tied to a role; a pasted text without skills is refused |
| TC-13 All skills | 100% (unit test) |
| TC-14 No skill | 0% (unit test) |
| TC-15 "javascript" and "JavaScript" | Same skill |
| TC-16 Partial set | Correct gap list (unit tests, all six rows of table 7.4) |
| TC-17 Other user's record | "Page does not exist"; also refused by the database |
| TC-18 Back after logout | Login page; the old cookie no longer works |
| TC-19 Script text as skill | Refused |
| TC-20 Mobile width | No sideways scrolling of the page |

## Differences from the data dictionary

- `skill_id` and `role_id` are short text ids such as `react`, not integers.
- `RESUMES` keeps the file name and marks. It does not keep the file or its text, to store less personal data.
- `PROFILES` also keeps study hours, speed, style, deadline and GitHub name.
- `ANALYSIS_RESULTS` also keeps the job title, the requirements used and readiness.
- New tables: `quiz_attempts`, `batches`, `batch_members`, `role_demand`, `rate_limits`.

## Security checklist (table 8.2)

| Control | Built |
| --- | --- |
| User authentication | Yes |
| Protected routes | Yes, checked on the server for every page and action |
| Row Level Security | Yes, on every table, with tests |
| Server-side validation | Yes |
| Upload restrictions | Yes: type by content, 10 MB. Files never reach the server |
| Secrets kept out of repository | Yes |
| HTTPS on deployment | Given by Vercel; confirm after deployment |
| Deletion of user data | Yes |

## Still blank

Team, dates, costs, hardware, live URL, measured speed, user feedback and personal reflections are for the team to fill in.
