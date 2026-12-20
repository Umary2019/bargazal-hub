create table if not exists public.academy_cohorts (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.academy_courses(id) on delete cascade,
  name text not null,
  starts_on date not null,
  capacity integer not null check (capacity > 0),
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now()
);

alter table public.academy_applications
  add column if not exists cohort_id uuid references public.academy_cohorts(id) on delete set null;

alter table public.academy_enrolments
  add column if not exists cohort_id uuid references public.academy_cohorts(id) on delete set null;

create index if not exists academy_cohorts_course_id_idx
  on public.academy_cohorts (course_id);
create index if not exists academy_applications_cohort_id_idx
  on public.academy_applications (cohort_id);
create index if not exists academy_enrolments_cohort_id_idx
  on public.academy_enrolments (cohort_id);

alter table public.academy_cohorts enable row level security;

create policy "read open cohorts for published courses"
  on public.academy_cohorts for select to anon, authenticated
  using (
    status = 'open'
    and exists (
      select 1
      from public.academy_courses c
      where c.id = academy_cohorts.course_id
        and c.is_published
    )
  );

create policy "admins manage cohorts"
  on public.academy_cohorts for all to authenticated
  using (public.academy_role() = 'admin')
  with check (public.academy_role() = 'admin');

create policy "assigned instructors read cohorts"
  on public.academy_cohorts for select to authenticated
  using (
    exists (
      select 1
      from public.academy_course_instructors i
      where i.course_id = academy_cohorts.course_id
        and i.instructor_id = auth.uid()
    )
  );

create or replace function public.academy_validate_application_cohort()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  cohort_row public.academy_cohorts%rowtype;
  reserved_seats integer;
begin
  if new.cohort_id is null then
    return new;
  end if;

  select *
    into cohort_row
    from public.academy_cohorts
    where id = new.cohort_id
    for update;

  if not found or cohort_row.course_id <> new.course_id or cohort_row.status <> 'open' then
    raise exception 'Selected cohort is not open for this course';
  end if;

  select count(*)
    into reserved_seats
    from public.academy_applications a
    where a.cohort_id = new.cohort_id
      and a.status <> 'rejected'
      and a.id is distinct from new.id;

  if reserved_seats >= cohort_row.capacity then
    raise exception 'Selected cohort has no remaining seats';
  end if;

  return new;
end;
$$;

drop trigger if exists academy_application_validate_cohort on public.academy_applications;
create trigger academy_application_validate_cohort
before insert or update of course_id, cohort_id on public.academy_applications
for each row execute function public.academy_validate_application_cohort();

create or replace function public.academy_activate_paid_enrolment()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.applicant_id is not null
    and new.status = 'accepted'
    and new.payment_status = 'paid' then
    insert into public.academy_enrolments (student_id, course_id, cohort_id, status)
    values (new.applicant_id, new.course_id, new.cohort_id, 'active')
    on conflict (student_id, course_id)
    do update set
      status = 'active',
      cohort_id = coalesce(excluded.cohort_id, public.academy_enrolments.cohort_id);
  end if;
  return new;
end;
$$;

drop trigger if exists academy_application_paid_enrolment on public.academy_applications;
create trigger academy_application_paid_enrolment
after insert or update of status, payment_status, cohort_id on public.academy_applications
for each row execute function public.academy_activate_paid_enrolment();
