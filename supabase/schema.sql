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
