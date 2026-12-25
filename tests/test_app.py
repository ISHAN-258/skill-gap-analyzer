import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from analyzer import find_skills, gap_analysis  # noqa: E402
from app import create_app  # noqa: E402
from skills_data import JOBS, SKILLS  # noqa: E402

RESUME = ("Asha Verma asha@example.com 9876543210 Education B.Tech college "
          "Skills Python SQL Git HTML CSS JavaScript React Excel "
          "Projects built a portfolio used by 200 users, GitHub link. Internship experience.")


class AppTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.client = create_app(self.tmp.name).test_client()

    def tearDown(self):
        self.tmp.cleanup()

    def test_data_is_consistent(self):
        self.assertEqual(len(JOBS), 10)
        for job, needed in JOBS.items():
            self.assertTrue(set(needed) <= set(SKILLS), job)

    def test_java_is_not_javascript(self):
        self.assertEqual(find_skills("JavaScript"), ["JavaScript"])

    def test_full_match(self):
        self.assertEqual(gap_analysis(list(JOBS["Data Analyst"]), "Data Analyst")["match"], 100)

    def test_flow(self):
        c = self.client
        self.assertEqual(c.get("/api/me").status_code, 401)
        user = {"name": "Asha", "email": "asha@example.com", "password": "test-pass-1"}
        self.assertEqual(c.post("/api/register", json=user).status_code, 200)
        self.assertEqual(c.post("/api/register", json=user).status_code, 409)
        result = c.post("/api/resume", json={"text": RESUME}).get_json()
        self.assertTrue(0 < result["score"] <= 10)
        gap = c.post("/api/gap", json={"job": "Full Stack Developer"}).get_json()
        self.assertIn("React", gap["have"])
        self.assertTrue(gap["roadmap"])
        c.post("/api/logout", json={})
        self.assertEqual(c.post("/api/gap", json={"job": "Data Analyst"}).status_code, 401)
        self.assertEqual(c.post("/api/login", json={**user, "password": "wrong"}).status_code, 401)
        self.assertEqual(c.post("/api/login", json=user).status_code, 200)


if __name__ == "__main__":
    unittest.main()
