import json
import os
import secrets
import sqlite3
from contextlib import closing
from functools import wraps
from pathlib import Path

from flask import Flask, g, jsonify, render_template, request, session
from werkzeug.security import check_password_hash, generate_password_hash

from analyzer import gap_analysis, score_resume
from skills_data import JOBS


def _secret_key(folder):
    """Keep one random key per install, outside git."""
    path = folder / "secret_key"
    if not path.exists():
        path.write_text(secrets.token_hex(32))
    return path.read_text()


def create_app(data_dir=None):
    app = Flask(__name__)
    folder = Path(data_dir or app.instance_path)
    folder.mkdir(parents=True, exist_ok=True)
    app.config.update(
        SECRET_KEY=os.environ.get("SECRET_KEY") or _secret_key(folder),
        DATABASE=str(folder / "app.db"),
        MAX_CONTENT_LENGTH=512 * 1024,
        SESSION_COOKIE_SAMESITE="Lax",
    )

    with closing(sqlite3.connect(app.config["DATABASE"])) as db, db:
        db.execute("""CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY, name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE, password TEXT NOT NULL, resume TEXT)""")

    def get_db():
        if "db" not in g:
            g.db = sqlite3.connect(app.config["DATABASE"])
            g.db.row_factory = sqlite3.Row
        return g.db

    @app.teardown_appcontext
    def close_db(_):
        db = g.pop("db", None)
        if db:
            db.close()

    def error(message, code=400):
        return jsonify(error=message), code

    def body():
        data = request.get_json(silent=True)
        return data if isinstance(data, dict) else {}

    def current_user():
        uid = session.get("uid")
        return uid and get_db().execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()

    def login_required(view):
        @wraps(view)
        def wrapped(*args, **kwargs):
            user = current_user()
            if not user:
                return error("Please log in.", 401)
            return view(user, *args, **kwargs)
        return wrapped

    @app.before_request
    def require_json():
        # HTML forms from other sites cannot send JSON, which blocks CSRF
        if request.method == "POST" and not request.is_json:
            return error("JSON required.", 415)

    @app.get("/")
    def index():
        return render_template("index.html")

    @app.post("/api/register")
    def register():
        d = body()
        name = str(d.get("name", "")).strip()
        email = str(d.get("email", "")).strip().lower()
        password = str(d.get("password", ""))
        if not name or "@" not in email or len(password) < 6:
            return error("Enter name, a valid email and a password of 6+ characters.")
        try:
            db = get_db()
            cur = db.execute("INSERT INTO users (name,email,password) VALUES (?,?,?)",
                             (name, email, generate_password_hash(password)))
            db.commit()
        except sqlite3.IntegrityError:
            return error("This email is already registered.", 409)
        session.clear()
        session["uid"] = cur.lastrowid
        return jsonify(name=name)

    @app.post("/api/login")
    def login():
        d = body()
        user = get_db().execute("SELECT * FROM users WHERE email=?",
                                (str(d.get("email", "")).strip().lower(),)).fetchone()
        if not user or not check_password_hash(user["password"], str(d.get("password", ""))):
            return error("Wrong email or password.", 401)
        session.clear()
        session["uid"] = user["id"]
        return jsonify(name=user["name"])

    @app.post("/api/logout")
    def logout():
        session.clear()
        return jsonify(ok=True)

    @app.get("/api/me")
    @login_required
    def me(user):
        resume = json.loads(user["resume"]) if user["resume"] else None
        return jsonify(name=user["name"], resume=resume, jobs=list(JOBS))

    @app.post("/api/resume")
    @login_required
    def resume(user):
        text = str(body().get("text", ""))
        if len(text.split()) < 20:
            return error("Could not read enough text. Upload a clearer resume.")
        result = score_resume(text)
        db = get_db()
        # only the result is stored, never the resume text or file
        db.execute("UPDATE users SET resume=? WHERE id=?", (json.dumps(result), user["id"]))
        db.commit()
        return jsonify(result)

    @app.post("/api/gap")
    @login_required
    def gap(user):
        job = body().get("job")
        if not isinstance(job, str) or job not in JOBS:
            return error("Unknown job.")
        if not user["resume"]:
            return error("Upload your resume first.")
        return jsonify(gap_analysis(json.loads(user["resume"])["skills"], job))

    return app


if __name__ == "__main__":
    create_app().run(debug=os.environ.get("FLASK_DEBUG") == "1")
