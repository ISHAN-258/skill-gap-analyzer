"""Uses a real MongoDB when TEST_MONGODB_URI is set (as in CI), otherwise mongomock."""
import json
import os
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from pymongo.errors import ServerSelectionTimeoutError  # noqa: E402

from analyzer import find_skills, gap_analysis, score_resume  # noqa: E402
from app import create_app  # noqa: E402
from security import HEADERS  # noqa: E402
from skills_data import JOBS, SKILLS  # noqa: E402

RESUME = ("Asha Verma asha@example.com 9876543210 Education B.Tech college "
          "Skills Python SQL Git HTML CSS JavaScript React Excel "
          "Projects built a portfolio used by 200 users, GitHub link. Internship experience.")
USER = {"name": "Asha", "email": "asha@example.com", "password": "test-pass-1"}


def new_db():
    uri = os.environ.get("TEST_MONGODB_URI")
    if uri:
        from pymongo import MongoClient
        client = MongoClient(uri, serverSelectionTimeoutMS=5000)
        client.drop_database("skill_gap_test")
    else:
        import mongomock
        client = mongomock.MongoClient()
    return client["skill_gap_test"]


class AnalyzerTests(unittest.TestCase):
    def test_data_is_consistent(self):
        self.assertEqual(len(JOBS), 10)
        for job, needed in JOBS.items():
            self.assertTrue(set(needed) <= set(SKILLS), job)

    def test_similar_words_are_not_mixed(self):
        self.assertEqual(find_skills("JavaScript"), ["JavaScript"])
        self.assertEqual(find_skills("github.com/asha"), [])

    def test_score_limits(self):
        self.assertEqual(score_resume("")["score"], 0)
        self.assertEqual(sum(c["max"] for c in score_resume("")["checks"]), 10)

    def test_full_and_empty_match(self):
        full = gap_analysis(list(JOBS["Data Analyst"]), "Data Analyst")
        self.assertEqual((full["match"], full["total_weeks"], full["roadmap"]), (100, 0, []))
        for job in JOBS:
            none = gap_analysis([], job)
            steps = [s for p in none["roadmap"] for s in p["steps"]]
            self.assertEqual(none["match"], 0)
            self.assertEqual(len(steps), len(JOBS[job]))
            self.assertEqual(steps[-1]["to"], none["total_weeks"])


class AppTests(unittest.TestCase):
    def setUp(self):
        self.db = new_db()
        self.app = create_app(self.db, "k" * 32)
        self.client = self.make_client()

    def make_client(self):
        client = self.app.test_client()
        client.environ_base["wsgi.url_scheme"] = "https"
        return client

    def post(self, path, data, client=None, **kw):
        return (client or self.client).post("/api/" + path, json=data, base_url="https://localhost", **kw)

    def get(self, path, client=None):
        return (client or self.client).get(path, base_url="https://localhost")

    def test_flow(self):
        self.assertEqual(self.post("register", USER).status_code, 200)
        self.assertEqual(self.get("/dashboard").status_code, 200)
        self.assertEqual(self.post("gap", {"job": "Data Analyst"}).status_code, 400)
        self.assertIsNone(self.post("resume", {"text": RESUME}).get_json()["gap"])
        gap = self.post("gap", {"job": "Full Stack Developer"}).get_json()["gap"]
        self.assertIn("React", gap["have"])
        self.assertEqual(self.get("/api/me").get_json()["gap"], gap)
        self.assertNotIn("9876543210", str(self.db.users.find_one()))

    def test_private_without_login(self):
        self.assertEqual(self.get("/dashboard").status_code, 302)
        self.assertEqual(self.get("/api/me").status_code, 401)
        for path in ("resume", "gap", "logout", "delete-account"):
            self.assertEqual(self.post(path, {}).status_code, 401, path)

    def test_logout_kills_copied_cookie(self):
        self.post("register", USER)
        cookie = self.client.get_cookie("session")
        thief = self.make_client()
        thief.set_cookie("session", cookie.value, secure=True)
        self.assertEqual(self.get("/api/me", thief).status_code, 200)
        self.post("logout", {})
        self.assertEqual(self.get("/api/me", thief).status_code, 401)

    def test_cookie_and_password_are_safe(self):
        header = self.post("register", USER).headers["Set-Cookie"]
        for flag in ("HttpOnly", "Secure", "SameSite=Lax"):
            self.assertIn(flag, header)
        self.assertTrue(self.db.users.find_one()["password"].startswith("scrypt:"))

    def test_bad_input(self):
        for change in ({"name": " "}, {"email": "x"}, {"password": "short"},
                       {"email": {"$ne": ""}}, {"password": ["a"] * 9}, {"name": "x" * 81}):
            self.assertEqual(self.post("register", {**USER, **change}).status_code, 400, change)
        self.post("register", USER)
        self.assertEqual(self.post("register", USER).status_code, 409)
        self.assertEqual(self.post("login", {"email": {"$gt": ""}, "password": "x"}).status_code, 401)
        self.assertEqual(self.post("gap", {"job": "Astronaut"}).status_code, 400)
        self.assertEqual(self.post("resume", {"text": "too short"}).status_code, 400)
        self.assertEqual(self.post("resume", {"text": "a" * 300000}).status_code, 413)

    def test_wrong_password_limit(self):
        self.post("register", USER)
        codes = [self.post("login", {**USER, "password": "wrong"}).status_code for _ in range(7)]
        self.assertEqual(codes, [401] * 6 + [429])
        self.assertEqual(self.post("login", USER).status_code, 429)

    def test_other_sites_refused(self):
        r = self.post("login", USER, headers={"Origin": "https://evil.example"})
        self.assertEqual(r.status_code, 403)
        self.assertNotIn("Access-Control-Allow-Origin", r.headers)
        self.assertEqual(self.client.post("/api/login", data=USER, base_url="https://localhost").status_code, 415)

    def test_delete_account(self):
        self.post("register", USER)
        self.assertEqual(self.post("delete-account", {"password": "wrong"}).status_code, 403)
        self.assertEqual(self.post("delete-account", {"password": USER["password"]}).status_code, 200)
        self.assertEqual(self.db.users.count_documents({}), 0)

    def test_name_is_escaped(self):
        self.post("register", {**USER, "name": "<script>x</script>"})
        self.assertNotIn(b"<script>x", self.get("/dashboard").data)

    def test_headers_everywhere(self):
        vercel = json.loads((ROOT / "vercel.json").read_text())["headers"][0]["headers"]
        self.assertEqual({h["key"]: h["value"] for h in vercel}, HEADERS)
        for path in ("/", "/style.css", "/api/me", "/nope"):
            self.assertLessEqual(set(HEADERS.items()), set(self.get(path).headers.items()), path)

    def test_seo_files(self):
        self.assertIn(b"/sitemap.xml", self.get("/robots.txt").data)
        self.assertIn(b"<loc>https://localhost/</loc>", self.get("/sitemap.xml").data)
        self.assertEqual(self.get("/share.png").status_code, 200)

    def test_opens_without_keys(self):
        with patch.dict(os.environ, {"MONGODB_URI": "", "SECRET_KEY": ""}):
            client = create_app().test_client()
        page = client.get("/")
        self.assertEqual(page.status_code, 200)
        self.assertIn(b"MONGODB_URI", page.data)
        self.assertIn(b"SECRET_KEY", page.data)
        self.assertEqual(client.post("/api/login", json=USER).status_code, 503)
        self.assertEqual(client.get("/dashboard").status_code, 302)

    def test_database_down(self):
        self.post("register", USER)
        with patch.object(type(self.db.users), "find_one", side_effect=ServerSelectionTimeoutError("x")):
            self.assertEqual(self.get("/").status_code, 200)
            self.assertEqual(self.get("/dashboard").status_code, 503)
            self.assertEqual(self.get("/api/me").status_code, 503)


if __name__ == "__main__":
    unittest.main()
