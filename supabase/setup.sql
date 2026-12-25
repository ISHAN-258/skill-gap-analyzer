-- Made by "npm run setup-sql". Do not edit. Run this whole file in the Supabase SQL Editor.

-- Skill Gap Analyzer: tables, access rules and functions. Safe to run again.

create table if not exists public.skills (
  skill_id varchar(40) primary key,
  skill_name varchar(80) not null unique,
  category varchar(50)
);

create table if not exists public.job_roles (
  role_id varchar(40) primary key,
  role_name varchar(80) not null unique,
  description text
);

create table if not exists public.role_skill (
  role_id varchar(40) references public.job_roles on delete cascade,
  skill_id varchar(40) references public.skills,
  weight decimal(3,2) not null check (weight > 0),
  primary key (role_id, skill_id)
);

create table if not exists public.profiles (
  profile_id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users on delete cascade,
  full_name varchar(100) not null,
  education varchar(150),
  hours_per_day decimal(3,1) not null default 2 check (hours_per_day between 0.5 and 12),
  pace varchar(10) not null default 'normal' check (pace in ('slow','normal','fast')),
  style varchar(10) not null default 'read' check (style in ('read','build')),
  deadline date,
  github_user varchar(39),
  current_analysis uuid,
  updated_at timestamptz not null default now()
);

create table if not exists public.resumes (
  resume_id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  file_name varchar(120) not null,
  score smallint not null check (score between 0 and 100),
  report jsonb not null,
  uploaded_at timestamptz not null default now()
);
create index if not exists resumes_user on public.resumes (user_id, uploaded_at desc);

create table if not exists public.user_skill (
  user_id uuid references auth.users on delete cascade,
  skill_id varchar(40) references public.skills,
  proficiency varchar(20) check (proficiency in ('beginner','intermediate','advanced')),
  source varchar(10) not null check (source in ('resume','manual','github','roadmap')),
  evidence varchar(10) not null default 'claimed' check (evidence in ('claimed','project')),
  primary key (user_id, skill_id)
);

create table if not exists public.analysis_results (
  analysis_id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  role_id varchar(40) references public.job_roles,
  job_title varchar(80) not null,
  requirements jsonb not null,
  match_percent decimal(5,2) not null check (match_percent between 0 and 100),
  ready_percent decimal(5,2) not null check (ready_percent between 0 and 100),
  gap_details jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists analysis_user on public.analysis_results (user_id, created_at desc);

create table if not exists public.recommendations (
  recommendation_id uuid primary key default gen_random_uuid(),
  analysis_id uuid not null references public.analysis_results on delete cascade,
  rec_type varchar(20) not null check (rec_type in ('role','improvement')),
  details text not null
);
create index if not exists recommendations_analysis on public.recommendations (analysis_id);

create table if not exists public.roadmap_steps (
  step_id uuid primary key default gen_random_uuid(),
  analysis_id uuid not null references public.analysis_results on delete cascade,
  skill_id varchar(40) references public.skills,
  sequence_no integer not null,
  guidance text,
  done_at timestamptz,
  unique (analysis_id, sequence_no)
);

create table if not exists public.quiz_attempts (
  attempt_id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  skill_id varchar(40) not null references public.skills,
  score smallint not null,
  passed boolean not null,
  created_at timestamptz not null default now()
);
create index if not exists quiz_user on public.quiz_attempts (user_id, skill_id);

create table if not exists public.batches (
  batch_id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users on delete cascade,
  batch_name varchar(80) not null,
  code varchar(12) not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.batch_members (
  batch_id uuid references public.batches on delete cascade,
  user_id uuid references auth.users on delete cascade,
  primary key (batch_id, user_id)
);

create table if not exists public.role_demand (
  role_id varchar(40) references public.job_roles on delete cascade,
  day date,
  openings integer not null,
  primary key (role_id, day)
);

create table if not exists public.rate_limits (
  key text primary key,
  resets_at timestamptz not null,
  hits integer not null
);

-- ---------- a profile for every new account ----------

create or replace function public.new_user_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (user_id, full_name)
  values (new.id, left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'Student'), 100))
  on conflict (user_id) do nothing;
  return new;
end $$;

drop trigger if exists on_new_user on auth.users;
create trigger on_new_user after insert on auth.users
  for each row execute function public.new_user_profile();

-- ---------- row level security on every table ----------

do $$
declare t text;
begin
  foreach t in array array['skills','job_roles','role_skill','role_demand','profiles','resumes','user_skill',
    'analysis_results','recommendations','roadmap_steps','quiz_attempts','batches','batch_members','rate_limits']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;

  foreach t in array array['skills','job_roles','role_skill','role_demand'] loop
    execute format('grant select on public.%I to authenticated', t);
    execute format('drop policy if exists "read reference data" on public.%I', t);
    execute format('create policy "read reference data" on public.%I for select to authenticated using (true)', t);
  end loop;

  foreach t in array array['profiles','resumes','user_skill','analysis_results'] loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format('create policy "own rows" on public.%I for all to authenticated
      using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
  end loop;

  foreach t in array array['recommendations','roadmap_steps'] loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format('create policy "own rows" on public.%I for all to authenticated
      using (exists (select 1 from public.analysis_results a where a.analysis_id = %I.analysis_id and a.user_id = (select auth.uid())))
      with check (exists (select 1 from public.analysis_results a where a.analysis_id = %I.analysis_id and a.user_id = (select auth.uid())))', t, t, t);
  end loop;
end $$;

-- quiz results are written only by the server, so nobody can award themselves a pass
grant select on public.quiz_attempts to authenticated;
drop policy if exists "read own" on public.quiz_attempts;
create policy "read own" on public.quiz_attempts for select to authenticated using ((select auth.uid()) = user_id);

grant select, delete on public.batch_members to authenticated;
drop policy if exists "own membership" on public.batch_members;
create policy "own membership" on public.batch_members for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "leave" on public.batch_members;
create policy "leave" on public.batch_members for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, delete on public.batches to authenticated;
drop policy if exists "see own or joined" on public.batches;
create policy "see own or joined" on public.batches for select to authenticated using (
  (select auth.uid()) = owner_id
  or exists (select 1 from public.batch_members m where m.batch_id = batches.batch_id and m.user_id = (select auth.uid())));
drop policy if exists "create own" on public.batches;
create policy "create own" on public.batches for insert to authenticated with check ((select auth.uid()) = owner_id);
drop policy if exists "delete own" on public.batches;
create policy "delete own" on public.batches for delete to authenticated using ((select auth.uid()) = owner_id);

-- ---------- functions ----------

-- counts one try; true while under the limit
create or replace function public.hit_limit(p_key text, p_max integer, p_seconds integer) returns boolean
language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  delete from public.rate_limits where resets_at < now() - interval '1 day';
  insert into public.rate_limits as r (key, resets_at, hits)
  values (p_key, now() + make_interval(secs => p_seconds), 1)
  on conflict (key) do update set
    hits = case when r.resets_at < now() then 1 else r.hits + 1 end,
    resets_at = case when r.resets_at < now() then excluded.resets_at else r.resets_at end
  returning hits into n;
  return n <= p_max;
end $$;

create or replace function public.join_batch(p_code text) returns text
language plpgsql security definer set search_path = '' as $$
declare b public.batches;
begin
  select * into b from public.batches where code = upper(trim(p_code));
  if b.batch_id is null or auth.uid() is null then return null; end if;
  insert into public.batch_members (batch_id, user_id) values (b.batch_id, auth.uid()) on conflict do nothing;
  return b.batch_name;
end $$;

-- totals only, for the batch owner, and only when 5 or more members have an analysis
create or replace function public.batch_report(p_batch uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare members integer; result jsonb;
begin
  if not exists (select 1 from public.batches where batch_id = p_batch and owner_id = auth.uid()) then return null; end if;
  select count(*) into members from public.batch_members where batch_id = p_batch;

  with latest as (
    select distinct on (a.user_id) a.user_id, a.match_percent, a.gap_details
    from public.analysis_results a
    join public.batch_members m on m.user_id = a.user_id and m.batch_id = p_batch
    order by a.user_id, a.created_at desc
  ), gaps as (
    select s.id, count(*)::int as students
    from latest l cross join lateral jsonb_array_elements_text(l.gap_details -> 'missing') as s(id)
    group by s.id having count(*) >= 2 order by count(*) desc, s.id limit 10
  )
  select jsonb_build_object('members', members, 'analysed', count(*))
    || case when count(*) < 5 then '{}'::jsonb else jsonb_build_object(
      'average', round(avg(match_percent)),
      'gaps', coalesce((select jsonb_agg(to_jsonb(g)) from gaps g), '[]'::jsonb)) end
  into result from latest;
  return result;
end $$;

revoke all on function public.new_user_profile() from public, anon, authenticated;
revoke all on function public.hit_limit(text, integer, integer) from public, anon, authenticated;
revoke all on function public.join_batch(text) from public, anon;
revoke all on function public.batch_report(uuid) from public, anon;
grant execute on function public.hit_limit(text, integer, integer) to service_role;
grant execute on function public.join_batch(text) to authenticated;
grant execute on function public.batch_report(uuid) to authenticated;

-- ---------- skills and job roles ----------

insert into public.skills (skill_id, skill_name, category) values
  ('python', 'Python', 'Language'),
  ('java', 'Java', 'Language'),
  ('cpp', 'C++', 'Language'),
  ('javascript', 'JavaScript', 'Language'),
  ('typescript', 'TypeScript', 'Language'),
  ('kotlin', 'Kotlin / Android', 'Mobile'),
  ('html', 'HTML', 'Web'),
  ('css', 'CSS', 'Web'),
  ('responsive', 'Responsive Design', 'Web'),
  ('tailwind', 'Tailwind CSS', 'Web'),
  ('react', 'React', 'Web'),
  ('nextjs', 'Next.js', 'Web'),
  ('nodejs', 'Node.js', 'Backend'),
  ('express', 'Express.js', 'Backend'),
  ('restapi', 'REST APIs', 'Backend'),
  ('graphql', 'GraphQL', 'Backend'),
  ('django', 'Django / Flask', 'Backend'),
  ('springboot', 'Spring Boot', 'Backend'),
  ('sql', 'SQL', 'Database'),
  ('mysql', 'MySQL', 'Database'),
  ('mongodb', 'MongoDB / NoSQL', 'Database'),
  ('git', 'Git', 'Tool'),
  ('dsa', 'Data Structures & Algorithms', 'Core'),
  ('oop', 'Object Oriented Programming', 'Core'),
  ('testing', 'Software Testing', 'Core'),
  ('systemdesign', 'System Design', 'Core'),
  ('excel', 'Excel', 'Data'),
  ('bi', 'Power BI / Tableau', 'Data'),
  ('dataanalysis', 'Data Analysis', 'Data'),
  ('statistics', 'Statistics', 'Data'),
  ('pandas', 'Pandas / NumPy', 'Data'),
  ('ml', 'Machine Learning', 'AI'),
  ('dl', 'Deep Learning', 'AI'),
  ('genai', 'Generative AI / LLMs', 'AI'),
  ('linux', 'Linux', 'Cloud'),
  ('networking', 'Computer Networks', 'Cloud'),
  ('docker', 'Docker', 'Cloud'),
  ('kubernetes', 'Kubernetes', 'Cloud'),
  ('cicd', 'CI/CD', 'Cloud'),
  ('cloud', 'Cloud (AWS / Azure / GCP)', 'Cloud'),
  ('security', 'Cyber Security', 'Security'),
  ('sectools', 'Security Tools', 'Security'),
  ('figma', 'Figma', 'Design'),
  ('ux', 'UX Research', 'Design'),
  ('flutter', 'Flutter / React Native', 'Mobile'),
  ('seo', 'SEO', 'Marketing'),
  ('marketing', 'Digital Marketing', 'Marketing'),
  ('content', 'Content Writing', 'Marketing'),
  ('communication', 'Communication', 'Soft skill')
on conflict (skill_id) do update set skill_name = excluded.skill_name, category = excluded.category;

insert into public.job_roles (role_id, role_name, description) values
  ('full-stack', 'Full Stack Developer', 'Build complete web apps, from the screen to the database.'),
  ('frontend', 'Frontend Developer', 'Build fast, accessible screens that people use.'),
  ('backend', 'Backend Developer', 'Design server systems, databases and APIs.'),
  ('web', 'Web Developer', 'Make and maintain websites for businesses.'),
  ('python-dev', 'Python Developer', 'Write Python services, scripts and tools.'),
  ('java-dev', 'Java Developer', 'Build business applications in Java.'),
  ('software-dev', 'Software Developer', 'Solve problems in code as part of a product team.'),
  ('data-analyst', 'Data Analyst', 'Turn raw data into decisions a business can use.'),
  ('data-scientist', 'Data Scientist', 'Answer hard questions with statistics and models.'),
  ('ai-ml', 'AI / ML Engineer', 'Train models and ship them inside products.'),
  ('devops', 'DevOps Engineer', 'Automate how software is tested, shipped and kept running.'),
  ('cyber', 'Cyber Security Analyst', 'Find weak points and respond to attacks.'),
  ('mobile', 'Mobile App Developer', 'Build apps for Android and iPhone.'),
  ('uiux', 'UI/UX Designer', 'Plan and design products people find easy to use.'),
  ('marketing', 'Digital Marketing Specialist', 'Bring the right visitors and turn them into customers.')
on conflict (role_id) do update set role_name = excluded.role_name, description = excluded.description;

delete from public.role_skill;
insert into public.role_skill (role_id, skill_id, weight) values
  ('full-stack', 'html', 3),
  ('full-stack', 'css', 3),
  ('full-stack', 'javascript', 3),
  ('full-stack', 'react', 3),
  ('full-stack', 'nodejs', 3),
  ('full-stack', 'express', 2),
  ('full-stack', 'restapi', 2),
  ('full-stack', 'sql', 2),
  ('full-stack', 'mongodb', 2),
  ('full-stack', 'git', 2),
  ('full-stack', 'typescript', 1),
  ('full-stack', 'testing', 1),
  ('full-stack', 'docker', 1),
  ('full-stack', 'dsa', 1),
  ('frontend', 'html', 3),
  ('frontend', 'css', 3),
  ('frontend', 'javascript', 3),
  ('frontend', 'react', 3),
  ('frontend', 'responsive', 2),
  ('frontend', 'git', 2),
  ('frontend', 'restapi', 2),
  ('frontend', 'typescript', 1),
  ('frontend', 'tailwind', 1),
  ('frontend', 'nextjs', 1),
  ('frontend', 'testing', 1),
  ('frontend', 'figma', 1),
  ('backend', 'restapi', 3),
  ('backend', 'sql', 3),
  ('backend', 'nodejs', 3),
  ('backend', 'git', 2),
  ('backend', 'dsa', 2),
  ('backend', 'express', 2),
  ('backend', 'mongodb', 2),
  ('backend', 'testing', 2),
  ('backend', 'docker', 1),
  ('backend', 'linux', 1),
  ('backend', 'systemdesign', 1),
  ('backend', 'cloud', 1),
  ('web', 'html', 3),
  ('web', 'css', 3),
  ('web', 'javascript', 3),
  ('web', 'responsive', 2),
  ('web', 'git', 2),
  ('web', 'tailwind', 2),
  ('web', 'react', 1),
  ('web', 'sql', 1),
  ('web', 'seo', 1),
  ('python-dev', 'python', 3),
  ('python-dev', 'sql', 3),
  ('python-dev', 'django', 2),
  ('python-dev', 'restapi', 2),
  ('python-dev', 'git', 2),
  ('python-dev', 'oop', 2),
  ('python-dev', 'testing', 1),
  ('python-dev', 'linux', 1),
  ('python-dev', 'docker', 1),
  ('python-dev', 'pandas', 1),
  ('java-dev', 'java', 3),
  ('java-dev', 'oop', 3),
  ('java-dev', 'sql', 3),
  ('java-dev', 'springboot', 2),
  ('java-dev', 'restapi', 2),
  ('java-dev', 'git', 2),
  ('java-dev', 'dsa', 2),
  ('java-dev', 'testing', 1),
  ('java-dev', 'docker', 1),
  ('java-dev', 'systemdesign', 1),
  ('software-dev', 'dsa', 3),
  ('software-dev', 'oop', 3),
  ('software-dev', 'sql', 3),
  ('software-dev', 'java', 2),
  ('software-dev', 'git', 2),
  ('software-dev', 'testing', 2),
  ('software-dev', 'python', 1),
  ('software-dev', 'systemdesign', 1),
  ('software-dev', 'linux', 1),
  ('software-dev', 'communication', 1),
  ('data-analyst', 'sql', 3),
  ('data-analyst', 'excel', 3),
  ('data-analyst', 'dataanalysis', 3),
  ('data-analyst', 'bi', 2),
  ('data-analyst', 'python', 2),
  ('data-analyst', 'statistics', 2),
  ('data-analyst', 'communication', 2),
  ('data-analyst', 'pandas', 1),
  ('data-scientist', 'python', 3),
  ('data-scientist', 'statistics', 3),
  ('data-scientist', 'ml', 3),
  ('data-scientist', 'sql', 3),
  ('data-scientist', 'pandas', 2),
  ('data-scientist', 'dataanalysis', 2),
  ('data-scientist', 'communication', 2),
  ('data-scientist', 'dl', 1),
  ('data-scientist', 'bi', 1),
  ('data-scientist', 'git', 1),
  ('ai-ml', 'python', 3),
  ('ai-ml', 'ml', 3),
  ('ai-ml', 'dl', 3),
  ('ai-ml', 'genai', 2),
  ('ai-ml', 'statistics', 2),
  ('ai-ml', 'pandas', 2),
  ('ai-ml', 'sql', 2),
  ('ai-ml', 'git', 2),
  ('ai-ml', 'docker', 1),
  ('ai-ml', 'cloud', 1),
  ('ai-ml', 'restapi', 1),
  ('devops', 'linux', 3),
  ('devops', 'docker', 3),
  ('devops', 'cicd', 3),
  ('devops', 'cloud', 3),
  ('devops', 'kubernetes', 2),
  ('devops', 'networking', 2),
  ('devops', 'git', 2),
  ('devops', 'python', 1),
  ('devops', 'security', 1),
  ('cyber', 'security', 3),
  ('cyber', 'networking', 3),
  ('cyber', 'linux', 3),
  ('cyber', 'sectools', 2),
  ('cyber', 'communication', 2),
  ('cyber', 'python', 1),
  ('cyber', 'cloud', 1),
  ('mobile', 'flutter', 3),
  ('mobile', 'kotlin', 3),
  ('mobile', 'restapi', 2),
  ('mobile', 'git', 2),
  ('mobile', 'mongodb', 2),
  ('mobile', 'java', 1),
  ('mobile', 'testing', 1),
  ('mobile', 'figma', 1),
  ('uiux', 'figma', 3),
  ('uiux', 'ux', 3),
  ('uiux', 'communication', 2),
  ('uiux', 'responsive', 2),
  ('uiux', 'html', 1),
  ('uiux', 'css', 1),
  ('marketing', 'marketing', 3),
  ('marketing', 'seo', 3),
  ('marketing', 'content', 2),
  ('marketing', 'communication', 2),
  ('marketing', 'excel', 1),
  ('marketing', 'dataanalysis', 1);
