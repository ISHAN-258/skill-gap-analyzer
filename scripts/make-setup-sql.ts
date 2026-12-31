/** Joins supabase/schema.sql with the skills and roles from src/lib/data into supabase/setup.sql. */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { SKILLS } from "../src/lib/data/skills.ts";
import { ROLES } from "../src/lib/data/roles.ts";

const text = (x: string) => `'${x.replaceAll("'", "''")}'`;
const rows = (list: string[][]) => list.map((r) => `  (${r.join(", ")})`).join(",\n");
const root = new URL("../supabase/", import.meta.url);

export function setupSql(): string {
  return `-- Made by "npm run setup-sql". Do not edit. Run this whole file in the Supabase SQL Editor.

${readFileSync(new URL("schema.sql", root), "utf8")}
-- ---------- skills and job roles ----------

insert into public.skills (skill_id, skill_name, category) values
${rows(SKILLS.map((s) => [text(s.id), text(s.name), text(s.category)]))}
on conflict (skill_id) do update set skill_name = excluded.skill_name, category = excluded.category;

insert into public.job_roles (role_id, role_name, description) values
${rows(ROLES.map((r) => [text(r.id), text(r.name), text(r.about)]))}
on conflict (role_id) do update set role_name = excluded.role_name, description = excluded.description;

delete from public.role_skill;
insert into public.role_skill (role_id, skill_id, weight) values
${rows(ROLES.flatMap((r) => r.needs.map((n) => [text(r.id), text(n.id), String(n.weight)])))};
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL("setup.sql", root), setupSql());
  writeFileSync(new URL("../public/setup.sql", root), setupSql()); // for the copy button on /setup
  console.log("supabase/setup.sql and public/setup.sql written");
}
