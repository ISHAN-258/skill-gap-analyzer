import { getUser, must, underLimit } from "@/lib/session";

/** Everything saved about the logged-in user, as one JSON file. */
export async function GET() {
  try {
    const user = await getUser();
    if (!user) return Response.json({ error: "Please log in." }, { status: 401 });
    if (!(await underLimit("export", user.id, 10, 3600))) return Response.json({ error: "Too many tries." }, { status: 429 });
    const tables = ["profiles", "resumes", "user_skill", "analysis_results", "recommendations", "roadmap_steps", "quiz_attempts", "batch_members"];
    const rows = await Promise.all(tables.map(async (name) => [name, must(await user.db.from(name).select("*"))]));
    return Response.json({ email: user.email, ...Object.fromEntries(rows) }, {
      headers: { "Content-Disposition": 'attachment; filename="skill-gap-data.json"', "Cache-Control": "private, no-store" },
    });
  } catch {
    return Response.json({ error: "Please try again later." }, { status: 503 });
  }
}
