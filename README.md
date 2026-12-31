# Skill Gap Analyzer

Students add their skills from a resume (PDF, DOCX or photo) or by hand, choose a job, and see
the skills they have, the ones they lack, a match percentage and a week-by-week roadmap.

Next.js, TypeScript, Tailwind CSS and Supabase. Everything needed runs on free plans.

## What it does

- Sign up, log in, reset password, export data, delete account
- Resume marks out of 100, with the rule for each part shown
- 15 job roles, or paste any job description
- Skill match (the report's formula) and job readiness (the same formula, weighted by proof)
- Proof levels: only listed, used in work, quiz passed. GitHub repositories can count as proof
- "What if I learn this?" simulator, job comparison, roadmap with a deadline
- Quizzes for every skill, interview practice, progress history, printable report
- College batches with totals only, English and Hindi, light and dark theme
- Optional: AI resume reading and interview feedback, live job openings, weekly demand
- `/demo` works without login or keys

## Set up Supabase (needed for login)

1. Create a free project at https://supabase.com and keep the database password safe.
2. Open **SQL Editor**, paste the whole of `supabase/setup.sql` and press **Run**. It is safe to run again.
3. Open **Authentication**, then **URL Configuration**. Set **Site URL** to your site, for example
   `https://your-app.vercel.app`, and add `https://your-app.vercel.app/auth/callback` to **Redirect URLs**.
   For local use also add `http://localhost:3000/auth/callback`.
4. Supabase sends confirm and reset emails. Its built-in sender allows only a few emails an hour, so
   for a whole class add your own SMTP server under **Authentication**, **Emails**.

## Put it on Vercel

1. Go to https://vercel.com/new and import this repository. Keep the default settings.
2. Add the environment variables below and press **Deploy**.
3. After any change to a variable, redeploy.

| Name | Needed? | Where to get it |
| --- | --- | --- |
| `SUPABASE_URL` | Yes | Supabase, Project Settings, API |
| `SUPABASE_ANON_KEY` | Yes | Same page: the `anon` or publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Same page: the `service_role` or secret key. Never share it |
| `SITE_URL` | With your own domain | For example `https://example.com` |
| `GEMINI_API_KEY` | No | https://aistudio.google.com |
| `GEMINI_MODEL` | No | Only to use another model than the default |
| `ADZUNA_APP_ID`, `ADZUNA_APP_KEY` | No | https://developer.adzuna.com |
| `CRON_SECRET` | With Adzuna | Any random text of 16+ characters. Lets Vercel run the weekly demand count |
| `GITHUB_TOKEN` | No | GitHub token without any permission, for more checks per hour |

Without the three Supabase keys the site opens, the demo works, and the home page names what is missing.

## Run on your computer

Needs Node.js 22 or newer.

    npm install
    cp .env.example .env.local     # Windows: copy .env.example .env.local
    npm run dev

Fill in `.env.local`, then open http://localhost:3000

## Tests

    npm test             # rules, resume marks, database access
    npm run typecheck
    npm run lint
    npm run build

The database tests run `supabase/setup.sql` on a real Postgres inside Node, so no account is needed.
GitHub Actions runs all four on every push.

## Backup

Check your Supabase plan: free projects do not include backups you can restore, and may be paused
when nobody uses them for a while. Install the PostgreSQL tools and run this daily, or at least
weekly, with the connection string from **Connect** in Supabase:

    pg_dump "YOUR_CONNECTION_STRING" --schema=public --schema=auth --data-only -Fc -f backup/skill-gap.dump

Backups hold emails and password hashes. Keep them private. `backup/` is in `.gitignore`.
Try restoring one into a spare Supabase project before you depend on it.

## Change jobs, skills or questions

Edit the files in `src/lib/data`. After changing skills or roles run `npm run setup-sql` and run the
new `supabase/setup.sql` in Supabase. Tests check that every skill has a quiz and an interview question.

## Where things are

| Path | Work |
| --- | --- |
| `src/lib/match.ts` | Matching, readiness, simulator, planning, job descriptions |
| `src/lib/resume.ts` | Resume marks |
| `src/lib/reader.ts` | Reads PDF, DOCX and photos in the browser |
| `src/actions` | Everything a user can change. Each checks login and input on the server |
| `src/proxy.ts`, `next.config.ts` | Security headers and session refresh |
| `supabase/schema.sql` | Tables, row level security, functions |
| `public/vendor` | pdf.js and Tesseract.js with their licences |
| `docs/report-values.md` | Real values for the blanks in the project report |

## Design

The job is a destination and the score is a highway milestone: the paint shows the match, the stone shows study
hours left. Colours are named in `src/app/globals.css`. Headings use Khand, text uses Anek (licences in `docs/font-licences.txt`).
If the roadmap page changes, take a new `public/roadmap.webp` from `/demo` at phone size.

## Limits

- Resume marks follow fixed rules. They do not judge how well a resume is written.
- English resumes only, first 4 pages. Old `.doc` files are not read.
- Skill lists, hours and questions are written by hand. Review them regularly.
- Quizzes have 5 fixed questions each, so a pass is a sign of knowledge, not a certificate.
- LinkedIn gives ordinary apps no access to skills. Upload the profile as a PDF instead.
