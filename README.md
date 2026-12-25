# Skill Gap Analyzer

Students log in, upload a resume (PDF or photo), get marks out of 10, pick one of 10 jobs,
and see the skills they have, the skills they lack and a week-by-week roadmap.

Flask + MongoDB. Plain HTML, CSS and JavaScript, so there is no front-end build step.

## Environment variables

| Name | What it is | Where to get it |
| --- | --- | --- |
| `MONGODB_URI` | Database address | MongoDB Atlas, steps below |
| `SECRET_KEY` | Signs login cookies, 32+ characters | Run `python -c "import secrets; print(secrets.token_hex(32))"` |

Without them the site still opens and says what is missing. Never commit the real values.

### Get MONGODB_URI (free)

1. Create an account at https://www.mongodb.com/atlas and make a free cluster.
2. **Database Access**: add a user with a long random password and the `readWrite` role on the `skill_gap` database only.
3. **Network Access**: allow `0.0.0.0/0`. Vercel has no fixed IP on the free plan, so the password is what protects the database.
4. **Connect**, then **Drivers**: copy the address and put your user name and password in it. If the password has symbols such as `@` or `/`, URL-encode them.

## Run on Vercel

1. Go to https://vercel.com/new and import this repository. Keep the default settings.
2. Under **Environment Variables** add `MONGODB_URI` and `SECRET_KEY`.
3. Press **Deploy**. If you add or change a variable later, redeploy.

## Run on your computer

Needs Python 3.13.

    python -m venv venv
    source venv/bin/activate        # Windows: venv\Scripts\activate
    pip install -r requirements.txt
    cp .env.example .env            # Windows: copy .env.example .env
    python app.py

Fill in `.env` before the last step, then open http://127.0.0.1:5000

## Tests

    pip install -r requirements-dev.txt
    python -m unittest discover tests

GitHub Actions runs them on every push against a real MongoDB.

## Backup

The free Atlas cluster has no automatic backup. Install the
[MongoDB Database Tools](https://www.mongodb.com/docs/database-tools/) and run this daily,
or at least weekly:

    mongodump --uri="YOUR_MONGODB_URI" --db=skill_gap --gzip --archive=backup/skill_gap.gz

To restore:

    mongorestore --uri="YOUR_MONGODB_URI" --gzip --archive=backup/skill_gap.gz

Backups hold emails and password hashes. Keep them private; `backup/` is already in `.gitignore`.

## Where things are

| File | Work |
| --- | --- |
| `app.py` | Pages, login, API, rate limits |
| `analyzer.py` | Resume marks and gap calculation |
| `skills_data.py` | Jobs, skills and roadmap text. Edit this to add a job |
| `security.py`, `vercel.json` | Security headers, kept equal by a test |
| `public/reader.js` | Reads PDF and photo in the browser |
| `public/vendor/` | pdf.js, Tesseract.js and fonts, with their licences |

## Limits

- Marking follows fixed rules (keywords and sections), not AI. It does not judge how well a resume is written.
- English resumes only. The first 3 pages of a PDF are read.
- Job skills are a hand-picked guide, not live job market data.
- There is no "forgot password" and emails are not verified, because both need an email service.
