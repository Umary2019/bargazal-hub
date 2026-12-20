create table if not exists public.academy_user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role public.academy_role not null default 'student',
  created_at timestamptz not null default now()
);

insert into public.academy_user_roles (user_id, role)
select id, role
from public.academy_profiles
on conflict (user_id) do nothing;

alter table public.academy_profiles drop column if exists role;

create or replace function public.academy_role()
returns public.academy_role
language sql
stable
security definer
set search_path = public
as $$
  select role
  from public.academy_user_roles
  where user_id = auth.uid()
$$;

create or replace function public.academy_handle_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.academy_profiles (id, full_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    new.raw_user_meta_data->>'phone'
  )
  on conflict (id) do nothing;

  insert into public.academy_user_roles (user_id, role)
  values (new.id, 'student')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_academy_profile on auth.users;
create trigger on_auth_user_academy_profile
after insert on auth.users
for each row execute function public.academy_handle_profile();
drop function if exists public.handle_academy_profile();

create table if not exists public.academy_payments (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.academy_applications(id) on delete restrict,
  reference text not null unique,
  amount_minor integer not null check (amount_minor > 0),
  currency text not null default 'NGN' check (currency = 'NGN'),
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  authorization_url text,
  channel text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.academy_course_instructors (
  course_id uuid not null references public.academy_courses(id) on delete cascade,
  instructor_id uuid not null references auth.users(id) on delete cascade,
  assigned_at timestamptz not null default now(),
  primary key (course_id, instructor_id)
);

create index if not exists academy_payments_application_id_idx
  on public.academy_payments (application_id);
create unique index if not exists academy_one_pending_payment_per_application_idx
  on public.academy_payments (application_id)
  where status = 'pending';

alter table public.academy_user_roles enable row level security;
alter table public.academy_payments enable row level security;
alter table public.academy_course_instructors enable row level security;

create policy "instructors read assigned student profiles"
  on public.academy_profiles for select to authenticated
  using (
    exists (
      select 1
      from public.academy_enrolments e
      join public.academy_course_instructors i on i.course_id = e.course_id
      where e.student_id = academy_profiles.id
        and i.instructor_id = auth.uid()
    )
  );

drop policy if exists "students submit applications" on public.academy_applications;
create policy "authenticated students submit own applications"
  on public.academy_applications for insert to authenticated
  with check (applicant_id = auth.uid() and public.academy_role() = 'student');

create policy "admins update applications"
  on public.academy_applications for update to authenticated
  using (public.academy_role() = 'admin')
  with check (public.academy_role() = 'admin');

drop policy if exists "staff read applications" on public.academy_applications;
create policy "admins read all applications"
  on public.academy_applications for select to authenticated
  using (public.academy_role() = 'admin');

create policy "admins manage courses"
  on public.academy_courses for all to authenticated
  using (public.academy_role() = 'admin')
  with check (public.academy_role() = 'admin');

create policy "admins manage instructor assignments"
  on public.academy_course_instructors for all to authenticated
  using (public.academy_role() = 'admin')
  with check (
    public.academy_role() = 'admin'
    and exists (
      select 1
      from public.academy_user_roles r
      where r.user_id = instructor_id
        and r.role = 'instructor'
    )
  );

create policy "instructors read own course assignments"
  on public.academy_course_instructors for select to authenticated
  using (instructor_id = auth.uid());

create policy "users read own academy role"
  on public.academy_user_roles for select to authenticated
  using (user_id = auth.uid() or public.academy_role() = 'admin');

create policy "students read own academy payments"
  on public.academy_payments for select to authenticated
  using (
    exists (
      select 1
      from public.academy_applications a
      where a.id = academy_payments.application_id
        and a.applicant_id = auth.uid()
    )
  );

create policy "admins read academy payments"
  on public.academy_payments for select to authenticated
  using (public.academy_role() = 'admin');

create policy "assigned instructors read courses"
  on public.academy_courses for select to authenticated
  using (
    exists (
      select 1
      from public.academy_course_instructors i
      where i.course_id = academy_courses.id
        and i.instructor_id = auth.uid()
    )
  );

drop policy if exists "staff read enrolments" on public.academy_enrolments;
create policy "admins read all enrolments"
  on public.academy_enrolments for select to authenticated
  using (public.academy_role() = 'admin');

create policy "instructors read assigned enrolments"
  on public.academy_enrolments for select to authenticated
  using (
    exists (
      select 1
      from public.academy_course_instructors i
      where i.course_id = academy_enrolments.course_id
        and i.instructor_id = auth.uid()
    )
  );

drop policy if exists "staff read lessons" on public.academy_lessons;
create policy "admins read all lessons"
  on public.academy_lessons for select to authenticated
  using (public.academy_role() = 'admin');

create policy "instructors read assigned lessons"
  on public.academy_lessons for select to authenticated
  using (
    exists (
      select 1
      from public.academy_course_instructors i
      where i.course_id = academy_lessons.course_id
        and i.instructor_id = auth.uid()
    )
  );

create policy "admins manage lessons"
  on public.academy_lessons for all to authenticated
  using (public.academy_role() = 'admin')
  with check (public.academy_role() = 'admin');

create policy "instructors manage assigned lessons"
  on public.academy_lessons for all to authenticated
  using (
    exists (
      select 1
      from public.academy_course_instructors i
      where i.course_id = academy_lessons.course_id
        and i.instructor_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.academy_course_instructors i
      where i.course_id = academy_lessons.course_id
        and i.instructor_id = auth.uid()
    )
  );

drop policy if exists "staff read attendance" on public.academy_attendance;
create policy "admins read all attendance"
  on public.academy_attendance for select to authenticated
  using (public.academy_role() = 'admin');

create policy "instructors read assigned attendance"
  on public.academy_attendance for select to authenticated
  using (
    exists (
      select 1
      from public.academy_lessons l
      join public.academy_course_instructors i on i.course_id = l.course_id
      where l.id = academy_attendance.lesson_id
        and i.instructor_id = auth.uid()
    )
  );

create policy "admins manage attendance"
  on public.academy_attendance for all to authenticated
  using (public.academy_role() = 'admin')
  with check (public.academy_role() = 'admin');

create policy "instructors manage assigned attendance"
  on public.academy_attendance for all to authenticated
  using (
    exists (
      select 1
      from public.academy_lessons l
      join public.academy_course_instructors i on i.course_id = l.course_id
      where l.id = academy_attendance.lesson_id
        and i.instructor_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.academy_lessons l
      join public.academy_course_instructors i on i.course_id = l.course_id
      where l.id = academy_attendance.lesson_id
        and i.instructor_id = auth.uid()
    )
  );

create policy "admins manage assessments"
  on public.academy_assessments for all to authenticated
  using (public.academy_role() = 'admin')
  with check (public.academy_role() = 'admin');

create policy "instructors read assigned assessments"
  on public.academy_assessments for select to authenticated
  using (
    exists (
      select 1
      from public.academy_course_instructors i
      where i.course_id = academy_assessments.course_id
        and i.instructor_id = auth.uid()
    )
  );

create policy "instructors manage assigned assessments"
  on public.academy_assessments for all to authenticated
  using (
    exists (
      select 1
      from public.academy_course_instructors i
      where i.course_id = academy_assessments.course_id
        and i.instructor_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.academy_course_instructors i
      where i.course_id = academy_assessments.course_id
        and i.instructor_id = auth.uid()
    )
  );

drop policy if exists "students manage own submissions" on public.academy_assessment_submissions;
create policy "students read own submissions"
  on public.academy_assessment_submissions for select to authenticated
  using (student_id = auth.uid());

create policy "students submit own ungraded work"
  on public.academy_assessment_submissions for insert to authenticated
  with check (
    student_id = auth.uid()
    and score is null
    and exists (
      select 1
      from public.academy_assessments a
      join public.academy_enrolments e on e.course_id = a.course_id
      where a.id = assessment_id
        and e.student_id = auth.uid()
        and e.status = 'active'
    )
  );

create policy "students edit ungraded work"
  on public.academy_assessment_submissions for update to authenticated
  using (student_id = auth.uid() and score is null)
  with check (student_id = auth.uid() and score is null);

create policy "admins manage assessment submissions"
  on public.academy_assessment_submissions for all to authenticated
  using (public.academy_role() = 'admin')
  with check (public.academy_role() = 'admin');

create policy "instructors manage assigned submissions"
  on public.academy_assessment_submissions for all to authenticated
  using (
    exists (
      select 1
      from public.academy_assessments a
      join public.academy_course_instructors i on i.course_id = a.course_id
      where a.id = academy_assessment_submissions.assessment_id
        and i.instructor_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.academy_assessments a
      join public.academy_course_instructors i on i.course_id = a.course_id
      where a.id = academy_assessment_submissions.assessment_id
        and i.instructor_id = auth.uid()
    )
  );

create or replace function public.academy_activate_paid_enrolment()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.applicant_id is not null
    and new.status = 'accepted'
    and new.payment_status = 'paid' then
    insert into public.academy_enrolments (student_id, course_id, status)
    values (new.applicant_id, new.course_id, 'active')
    on conflict (student_id, course_id)
    do update set status = 'active';
  end if;
  return new;
end;
$$;

drop trigger if exists academy_application_paid_enrolment on public.academy_applications;
create trigger academy_application_paid_enrolment
after insert or update of status, payment_status on public.academy_applications
for each row execute function public.academy_activate_paid_enrolment();

create or replace function public.academy_settle_payment(
  _reference text,
  _amount_minor integer,
  _channel text,
  _paid_at timestamptz
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  payment_row public.academy_payments%rowtype;
begin
  select *
    into payment_row
    from public.academy_payments
    where reference = _reference
    for update;

  if not found then
    raise exception 'Academy payment reference not found';
  end if;

  if payment_row.amount_minor <> _amount_minor then
    raise exception 'Verified payment amount does not match the application fee';
  end if;

  if payment_row.status = 'paid' then
    return jsonb_build_object('ok', true, 'already_paid', true, 'application_id', payment_row.application_id);
  end if;

  update public.academy_payments
    set status = 'paid',
        channel = _channel,
        paid_at = _paid_at,
        updated_at = now()
    where id = payment_row.id;

  update public.academy_applications
    set payment_status = 'paid',
        payment_reference = _reference,
        updated_at = now()
    where id = payment_row.application_id;

  update public.academy_payments
    set status = 'failed',
        updated_at = now()
    where application_id = payment_row.application_id
      and id <> payment_row.id
      and status = 'pending';

  return jsonb_build_object('ok', true, 'already_paid', false, 'application_id', payment_row.application_id);
end;
$$;

revoke all on function public.academy_settle_payment(text, integer, text, timestamptz)
  from public, anon, authenticated;
grant execute on function public.academy_settle_payment(text, integer, text, timestamptz)
  to service_role;
