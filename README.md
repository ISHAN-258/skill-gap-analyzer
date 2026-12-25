# Skill Gap Analyzer

Students log in, upload a resume (PDF or photo), get a score out of 10, pick one of
10 job roles and see which skills they have, which are missing, and a roadmap.

## Run

    python -m venv venv
    source venv/bin/activate        # Windows: venv\Scripts\activate
    pip install -r requirements.txt
    python app.py

Open http://127.0.0.1:5000 and create an account.

## Test

    python -m unittest discover tests

## Notes

- Text is read in the browser (pdf.js, Tesseract.js). Internet is needed to load them.
- Only English resumes. The first 3 pages of a PDF are read.
- Scoring is rule based (keywords and sections), not AI.
- Job skill lists are a hand-picked starting point; edit `skills_data.py`.
- For local use. Before hosting publicly add HTTPS, secure cookies, login rate
  limits and a production server.
