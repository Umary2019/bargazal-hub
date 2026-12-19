create extension if not exists pgcrypto;

create type public.academy_role as enum ('student', 'instructor', 'admin');
create type public.academy_application_status as enum ('draft', 'submitted', 'under_review', 'accepted', 'rejected');
create type public.academy_enrolment_status as enum ('pending', 'active', 'completed', 'withdrawn');
create type public.academy_payment_status as enum ('not_started', 'pending', 'paid', 'failed', 'refunded');

create table if not exists public.academy_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role public.academy_role not null default 'student',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.academy_courses (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text not null,
  duration_weeks integer not null check (duration_weeks > 0),
  fee_minor integer not null default 0 check (fee_minor >= 0),
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.academy_applications (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid references auth.users(id),
  full_name text not null,
  email text not null,
  phone text not null,
  course_id uuid not null references public.academy_courses(id),
  status public.academy_application_status not null default 'submitted',
  payment_status public.academy_payment_status not null default 'not_started',
  payment_reference text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.academy_enrolments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.academy_courses(id),
  status public.academy_enrolment_status not null default 'pending',
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  created_at timestamptz not null default now(),
  unique (student_id, course_id)
);

create table if not exists public.academy_lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.academy_courses(id) on delete cascade,
  title text not null,
  content text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.academy_attendance (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.academy_lessons(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  attended boolean not null default false,
  recorded_at timestamptz not null default now(),
  unique (lesson_id, student_id)
);

create table if not exists public.academy_assessments (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid references public.academy_lessons(id) on delete cascade,
  course_id uuid not null references public.academy_courses(id) on delete cascade,
  title text not null,
  instructions text,
  due_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.academy_assessment_submissions (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.academy_assessments(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  submission text,
  score numeric,
  submitted_at timestamptz not null default now(),
  unique (assessment_id, student_id)
);

create or replace function public.academy_role()
returns public.academy_role
language sql
stable
security definer
set search_path = public
as $$ select role from public.academy_profiles where id = auth.uid() $$;

create or replace function public.handle_academy_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.academy_profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_academy_profile on auth.users;
create trigger on_auth_user_academy_profile
after insert on auth.users
for each row execute function public.handle_academy_profile();

alter table public.academy_profiles enable row level security;
alter table public.academy_courses enable row level security;
alter table public.academy_applications enable row level security;
alter table public.academy_enrolments enable row level security;
alter table public.academy_lessons enable row level security;
alter table public.academy_attendance enable row level security;
alter table public.academy_assessments enable row level security;
alter table public.academy_assessment_submissions enable row level security;

create policy "published courses are public" on public.academy_courses for select using (is_published);
create policy "profiles read own" on public.academy_profiles for select using (id = auth.uid());
create policy "admins read profiles" on public.academy_profiles for select using (public.academy_role() = 'admin');
create policy "students submit applications" on public.academy_applications for insert with check (applicant_id = auth.uid() or applicant_id is null);
create policy "students read own applications" on public.academy_applications for select using (applicant_id = auth.uid());
create policy "staff read applications" on public.academy_applications for select using (public.academy_role() in ('instructor','admin'));
create policy "students read own enrolments" on public.academy_enrolments for select using (student_id = auth.uid());
create policy "staff read enrolments" on public.academy_enrolments for select using (public.academy_role() in ('instructor','admin'));
create policy "published lessons read for enrolled" on public.academy_lessons for select using (
  is_published and exists (
    select 1 from public.academy_enrolments e
    where e.course_id = academy_lessons.course_id and e.student_id = auth.uid() and e.status = 'active'
  )
);
create policy "staff read lessons" on public.academy_lessons for select using (public.academy_role() in ('instructor','admin'));
create policy "students read own attendance" on public.academy_attendance for select using (student_id = auth.uid());
create policy "staff read attendance" on public.academy_attendance for select using (public.academy_role() in ('instructor','admin'));
create policy "students read assessments" on public.academy_assessments for select using (exists (
  select 1 from public.academy_enrolments e
  where e.course_id = academy_assessments.course_id and e.student_id = auth.uid() and e.status = 'active'
));
create policy "students manage own submissions" on public.academy_assessment_submissions for all using (student_id = auth.uid()) with check (student_id = auth.uid());

insert into public.academy_courses (slug,title,description,duration_weeks,fee_minor) values
('computer-basics','Computer Basics','Master essential computer skills and digital literacy.',4,2500000),
('web-development','Web Development','Design and build accessible, responsive websites.',10,3500000),
('cybersecurity-fundamentals','Cybersecurity Fundamentals','Understand digital threats and the foundations of secure systems.',8,3000000)
on conflict (slug) do update set title=excluded.title, description=excluded.description;
