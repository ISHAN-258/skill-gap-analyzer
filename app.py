"""Skill Gap Analyzer: Flask app. Vercel runs the `app` object at the bottom."""
import hashlib
import mimetypes
import os
import re
import secrets
from datetime import datetime, timedelta, timezone
from functools import wraps
from urllib.parse import urlsplit

from dotenv import load_dotenv
from flask import Flask, Response, jsonify, redirect, render_template, request, session
from pymongo import MongoClient, ReturnDocument
from pymongo.errors import DuplicateKeyError, PyMongoError
from werkzeug.exceptions import HTTPException
from werkzeug.security import check_password_hash, generate_password_hash

from analyzer import gap_analysis, score_resume
from security import HEADERS
from skills_data import JOBS

EMAIL = re.compile(r"[^@\s]{1,64}@[^@\s]+\.[^@\s]{2,}")
DUMMY_HASH = generate_password_hash(secrets.token_hex(16))
mimetypes.add_type("text/javascript", ".mjs")  # some Windows setups lack this


class ApiError(Exception):
    def __init__(self, message, code=400):
        self.message, self.code = message, code


def create_app(db=None, secret_key=None):
    app = Flask(__name__, static_folder="public", static_url_path="")
    secret_key = secret_key or os.environ.get("SECRET_KEY", "")
    uri = os.environ.get("MONGODB_URI", "")

    problems = []
    if db is None and not uri:
        problems.append(("MONGODB_URI", "is not set"))
    if not secret_key:
        problems.append(("SECRET_KEY", "is not set"))
    elif len(secret_key) < 32:
        problems.append(("SECRET_KEY", "is too short, use 32 or more characters"))

    app.config.update(
        SECRET_KEY=secret_key,
        MAX_CONTENT_LENGTH=256 * 1024,
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SECURE=True,
        SESSION_COOKIE_SAMESITE="Lax",
        PERMANENT_SESSION_LIFETIME=timedelta(days=7),
    )
    store = {"db": db, "ready": False}

    def get_db():
        if problems:
            raise ApiError("The site is not set up yet. See the home page.", 503)
        if store["db"] is None:
            store["db"] = MongoClient(uri, serverSelectionTimeoutMS=5000, connectTimeoutMS=5000,
                                      socketTimeoutMS=8000).get_database("skill_gap")
        if not store["ready"]:
            # old rate limit counters delete themselves
            store["db"].limits.create_index("expires", expireAfterSeconds=0)
            store["ready"] = True
        return store["db"]

    # ---------- helpers ----------

    def client_ip():
        # Vercel sets x-real-ip itself, so a visitor cannot fake it there
        if os.environ.get("VERCEL"):
            return request.headers.get("x-real-ip", "unknown")
        return request.remote_addr or "unknown"

    def limit_id(name, who, minutes):
        window = int(datetime.now(timezone.utc).timestamp() // (minutes * 60))
        return f"{name}:{hashlib.sha256(who.encode()).hexdigest()[:32]}:{window}"

    def rate_limit(name, who, most, minutes):
        row = get_db().limits.find_one_and_update(
            {"_id": limit_id(name, who, minutes)},
            {"$inc": {"n": 1},
             "$setOnInsert": {"expires": datetime.now(timezone.utc) + timedelta(minutes=minutes)}},
            upsert=True, return_document=ReturnDocument.AFTER)
        if row["n"] > most:
            raise ApiError(f"Too many tries. Please wait up to {minutes} minutes.", 429)

    def field(name, longest):
        data = request.get_json(silent=True)
        value = data.get(name) if isinstance(data, dict) else None
        if not isinstance(value, str) or "\x00" in value:
            return ""
        if len(value) > longest:
            raise ApiError(f"The {name} is too long.")
        return value

    def current_user():
        email, token = session.get("email"), session.get("token")
        if problems or not email or not token:
            return None
        return get_db().users.find_one({"_id": str(email), "token": str(token)})

    def start_session(user):
        session.clear()
        session.permanent = True
        session["email"], session["token"] = user["_id"], user["token"]

    def login_required(view):
        @wraps(view)
        def wrapped():
            user = current_user()
            if not user:
                raise ApiError("Please log in again.", 401)
            return view(user)
        return wrapped

    # ---------- checks on every request ----------

    @app.before_request
    def same_site_only():
        if request.method in ("GET", "HEAD", "OPTIONS"):
            return
        origin = request.headers.get("Origin")
        if origin and urlsplit(origin).netloc != request.host:
            raise ApiError("Request from another site refused.", 403)
        if not request.is_json:
            raise ApiError("JSON required.", 415)

    @app.after_request
    def headers(response):
        response.headers.update(HEADERS)
        if request.endpoint != "static":
            response.headers["Cache-Control"] = "no-store"
        return response

    def failed(message, code):
        if request.path.startswith("/api/"):
            return jsonify(error=message), code
        return render_template("error.html", code=code, message=message), code

    @app.errorhandler(ApiError)
    def on_api_error(e):
        return failed(e.message, e.code)

    @app.errorhandler(PyMongoError)
    def on_db_error(e):
        app.logger.error("Database error: %s", type(e).__name__)  # no details, they may hold data
        return failed("The database is not reachable. Please try again in a minute.", 503)

    @app.errorhandler(HTTPException)
    def on_http_error(e):
        return failed("This page does not exist." if e.code == 404 else e.name, e.code)

    @app.errorhandler(Exception)
    def on_crash(e):
        app.logger.exception("Unexpected error")
        return failed("Something went wrong on our side. Please try again.", 500)

    @app.context_processor
    def site():
        host = os.environ.get("VERCEL_PROJECT_PRODUCTION_URL")
        return {"site_url": f"https://{host}" if host else request.url_root.rstrip("/")}

    # ---------- pages ----------

    @app.get("/")
    def index():
        if not problems and session.get("email"):
            try:
                if current_user():
                    return redirect("/dashboard")
            except PyMongoError:
                pass  # the home page must open even when the database is down
        return render_template("index.html", problems=problems)

    @app.get("/dashboard")
    def dashboard():
        user = current_user()
        if not user:
            return redirect("/")
        return render_template("dashboard.html", name=user["name"], jobs=list(JOBS))

    @app.get("/robots.txt")
    def robots():
        return Response(f"User-agent: *\nDisallow: /api/\nDisallow: /dashboard\n"
                        f"Sitemap: {site()['site_url']}/sitemap.xml\n", mimetype="text/plain")

    @app.get("/sitemap.xml")
    def sitemap():
        return Response(render_template("sitemap.xml"), mimetype="application/xml")

    # ---------- account ----------

    @app.post("/api/register")
    def register():
        # generous, because a whole college can share one IP address
        rate_limit("register", client_ip(), 40, 60)
        name = " ".join(field("name", 80).split())
        email, password = field("email", 254).strip().lower(), field("password", 128)
        if not name:
            raise ApiError("Enter your name.")
        if not EMAIL.fullmatch(email):
            raise ApiError("Enter a valid email.")
        if len(password) < 8:
            raise ApiError("Use a password of 8 or more characters.")
        user = {"_id": email, "name": name, "password": generate_password_hash(password),
                "token": secrets.token_hex(16), "created": datetime.now(timezone.utc)}
        try:
            get_db().users.insert_one(user)
        except DuplicateKeyError:
            raise ApiError("This email already has an account. Log in instead.", 409)
        start_session(user)
        return jsonify(ok=True)

    @app.post("/api/login")
    def login():
        email, password = field("email", 254).strip().lower(), field("password", 128)
        pair = client_ip() + "|" + email
        rate_limit("login-ip", client_ip(), 150, 15)
        rate_limit("login-email", email, 30, 15)
        rate_limit("login", pair, 6, 15)
        user = get_db().users.find_one({"_id": email})
        # always check one hash, so timing does not reveal which emails exist
        good = check_password_hash(user["password"] if user else DUMMY_HASH, password)
        if not user or not good:
            raise ApiError("Wrong email or password.", 401)
        get_db().limits.delete_one({"_id": limit_id("login", pair, 15)})
        start_session(user)
        return jsonify(ok=True)

    @app.post("/api/logout")
    @login_required
    def logout(user):
        # a new token makes every old cookie of this account useless
        get_db().users.update_one({"_id": user["_id"]}, {"$set": {"token": secrets.token_hex(16)}})
        session.clear()
        return jsonify(ok=True)

    @app.post("/api/delete-account")
    @login_required
    def delete_account(user):
        rate_limit("delete", user["_id"], 6, 15)
        if not check_password_hash(user["password"], field("password", 128)):
            raise ApiError("Wrong password.", 403)
        get_db().users.delete_one({"_id": user["_id"]})
        session.clear()
        return jsonify(ok=True)

    # ---------- resume ----------

    def gap_for(user):
        if user.get("resume") and user.get("job") in JOBS:
            return gap_analysis(user["resume"]["skills"], user["job"])
        return None

    @app.get("/api/me")
    @login_required
    def me(user):
        return jsonify(resume=user.get("resume"), gap=gap_for(user))

    @app.post("/api/resume")
    @login_required
    def resume(user):
        rate_limit("resume", user["_id"], 20, 10)
        text = field("text", 60000)
        if len(re.findall(r"[A-Za-z]{2,}", text)) < 20:
            raise ApiError("Very little text could be read. Try a clearer photo or the PDF.")
        result = score_resume(text)
        # only the result is stored, never the resume text or file
        get_db().users.update_one({"_id": user["_id"]}, {"$set": {"resume": result}})
        return jsonify(resume=result, gap=gap_for({**user, "resume": result}))

    @app.post("/api/gap")
    @login_required
    def gap(user):
        rate_limit("gap", user["_id"], 60, 10)
        job = field("job", 80)
        if job not in JOBS:
            raise ApiError("Choose a job from the list.")
        if not user.get("resume"):
            raise ApiError("Upload your resume first.")
        get_db().users.update_one({"_id": user["_id"]}, {"$set": {"job": job}})
        return jsonify(gap=gap_for({**user, "job": job}))

    return app


load_dotenv()
app = create_app()

if __name__ == "__main__":
    app.config["SESSION_COOKIE_SECURE"] = False  # local http only
    app.run(port=5000)
