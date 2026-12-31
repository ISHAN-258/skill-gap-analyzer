/** Runs supabase/setup.sql on a real Postgres (PGlite) and checks who can see what. */
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, expect, it } from "vitest";
import { setupSql } from "../scripts/make-setup-sql";

const db = new PGlite();
const file = readFileSync(new URL("../supabase/setup.sql", import.meta.url), "utf8");
it("keeps the copy for /setup the same", () => expect(readFileSync(new URL("../public/setup.sql", import.meta.url), "utf8")).toBe(file));
const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";

async function as<T>(user: string | null, sql: string, params: unknown[] = []) {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [user ?? ""]);
    await tx.exec(`set local role ${user ? "authenticated" : "anon"}`);
    return (await tx.query<T>(sql, params)).rows;
  });
}

const analysis = (user: string, missing: string[]) => db.query(
  `insert into analysis_results (user_id, job_title, requirements, match_percent, ready_percent, gap_details)
   values ($1, 'Test', '[]', 40, 30, $2)`, [user, JSON.stringify({ missing })]);

beforeAll(async () => {
  // the parts Supabase provides
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; grant usage on schema auth to anon, authenticated, service_role;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;`);
  await db.exec(file);
  await db.exec(file); // running it twice must be safe
  await db.query("insert into auth.users values ($1, 'a@x.in', '{\"full_name\":\"Asha\"}'), ($2, 'b@x.in', '{}')", [A, B]);
  await analysis(A, ["git"]);
  await analysis(B, ["sql"]);
});

it("is up to date with src/lib/data", () => expect(file).toBe(setupSql()));

it("has row level security on every table", async () => {
  const { rows } = await db.query("select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity");
  expect(rows).toEqual([]);
});

it("creates a profile for each new user", async () => {
  expect(await as(A, "select full_name from profiles")).toEqual([{ full_name: "Asha" }]);
});

it("hides other users' rows and refuses writing them (TC-17)", async () => {
  expect(await as(A, "select user_id from analysis_results")).toEqual([{ user_id: A }]);
  expect(await as(A, "update analysis_results set job_title = 'x' where user_id = $1 returning 1", [B])).toEqual([]);
  await expect(as(A, "insert into user_skill (user_id, skill_id, source) values ($1, 'git', 'manual')", [B])).rejects.toThrow(/row-level security/);
  const theirs = (await db.query<{ analysis_id: string }>("select analysis_id from analysis_results where user_id = $1", [B])).rows[0].analysis_id;
  await expect(as(A, "insert into roadmap_steps (analysis_id, sequence_no) values ($1, 1)", [theirs])).rejects.toThrow(/row-level security/);
});

it("shows nothing to visitors and lets nobody award a quiz pass or touch limits", async () => {
  for (const t of ["profiles", "analysis_results", "skills", "rate_limits"]) await expect(as(null, `select * from ${t}`)).rejects.toThrow(/permission denied/);
  await expect(as(A, "insert into quiz_attempts (user_id, skill_id, score, passed) values ($1, 'git', 5, true)", [A])).rejects.toThrow(/permission denied/);
  await expect(as(A, "select hit_limit('x', 1, 60)")).rejects.toThrow(/permission denied/);
});

it("counts tries", async () => {
  const hit = async () => (await db.query<{ ok: boolean }>("select hit_limit('login:x', 2, 60) as ok")).rows[0].ok;
  expect([await hit(), await hit(), await hit()]).toEqual([true, true, false]);
});

it("gives a teacher totals only, and only from five students", async () => {
  await as(A, "insert into batches (owner_id, batch_name, code) values ($1, 'MCA 3', 'MCA3ABCD')", [A]);
  const id = (await db.query<{ batch_id: string }>("select batch_id from batches")).rows[0].batch_id;
  const report = async (who: string) => (await as<{ r: unknown }>(who, "select batch_report($1) as r", [id]))[0].r;
  expect(await as(B, "select * from batches")).toEqual([]);
  expect((await as<{ n: string }>(B, "select join_batch(' mca3abcd ') as n"))[0].n).toBe("MCA 3");
  expect((await as<{ n: string }>(B, "select join_batch('WRONG') as n"))[0].n).toBeNull();
  expect(await report(A)).toEqual({ members: 1, analysed: 1 });
  for (let i = 1; i <= 4; i++) {
    const u = `00000000-0000-0000-0000-00000000010${i}`;
    await db.query("insert into auth.users values ($1, $2, '{}')", [u, `${i}@x.in`]);
    await as(u, "select join_batch('MCA3ABCD')");
    await analysis(u, i < 3 ? ["sql", "git"] : ["sql"]);
  }
  expect(await report(A)).toEqual({ members: 5, analysed: 5, average: 40, gaps: [{ id: "sql", students: 5 }, { id: "git", students: 2 }] });
  expect(await report(B)).toBeNull();
  expect(await as(A, "select * from batch_members")).toEqual([]);
});

it("removes everything of a deleted user", async () => {
  await db.query("delete from auth.users where id = $1", [B]);
  expect((await db.query("select 1 from analysis_results where user_id = $1", [B])).rows).toEqual([]);
});
