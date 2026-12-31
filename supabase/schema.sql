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

-- the college batch feature was removed; this clears it from older databases
drop function if exists public.join_batch(text);
drop function if exists public.batch_report(uuid);
drop table if exists public.batch_members, public.batches cascade;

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
    'analysis_results','recommendations','roadmap_steps','quiz_attempts','rate_limits']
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

revoke all on function public.new_user_profile() from public, anon, authenticated;
revoke all on function public.hit_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.hit_limit(text, integer, integer) to service_role;
