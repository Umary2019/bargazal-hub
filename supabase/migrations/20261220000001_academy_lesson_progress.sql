create table if not exists public.academy_lesson_progress (
  lesson_id uuid not null references public.academy_lessons(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (lesson_id, student_id)
);

create table if not exists public.academy_certificates (
  id uuid primary key default gen_random_uuid(),
  certificate_number text not null unique,
  student_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.academy_courses(id) on delete restrict,
  issued_at timestamptz not null default now(),
  unique (student_id, course_id)
);

alter table public.academy_lesson_progress enable row level security;
alter table public.academy_certificates enable row level security;

create policy "students read own lesson progress"
  on public.academy_lesson_progress for select to authenticated
  using (student_id = auth.uid());

create policy "students read own certificates"
  on public.academy_certificates for select to authenticated
  using (student_id = auth.uid());

create policy "admins read academy certificates"
  on public.academy_certificates for select to authenticated
  using (public.academy_role() = 'admin');

create or replace function public.academy_complete_lesson(_lesson_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  current_student uuid := auth.uid();
  lesson_course_id uuid;
  lesson_count integer;
  completed_count integer;
  new_progress integer;
begin
  if current_student is null then
    raise exception 'Sign in to complete a lesson';
  end if;

  select course_id
    into lesson_course_id
    from public.academy_lessons
    where id = _lesson_id
      and is_published;

  if not found then
    raise exception 'Published lesson not found';
  end if;

  if not exists (
    select 1
    from public.academy_enrolments
    where student_id = current_student
      and course_id = lesson_course_id
      and status in ('active', 'completed')
  ) then
    raise exception 'Active course enrolment required';
  end if;

  insert into public.academy_lesson_progress (lesson_id, student_id)
  values (_lesson_id, current_student)
  on conflict (lesson_id, student_id) do nothing;

  select count(*)
    into lesson_count
    from public.academy_lessons
    where course_id = lesson_course_id
      and is_published;

  select count(*)
    into completed_count
    from public.academy_lesson_progress p
    join public.academy_lessons l on l.id = p.lesson_id
    where p.student_id = current_student
      and l.course_id = lesson_course_id
      and l.is_published;

  new_progress := least(100, floor(completed_count * 100.0 / lesson_count)::integer);

  update public.academy_enrolments
    set progress_percent = new_progress,
        status = case when new_progress = 100 then 'completed'::public.academy_enrolment_status else 'active'::public.academy_enrolment_status end
    where student_id = current_student
      and course_id = lesson_course_id;

  if new_progress = 100 then
    insert into public.academy_certificates (certificate_number, student_id, course_id)
    values (
      'BTA-CERT-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
      current_student,
      lesson_course_id
    )
    on conflict (student_id, course_id) do nothing;
  end if;

  return jsonb_build_object(
    'ok', true,
    'progress_percent', new_progress,
    'completed_count', completed_count,
    'lesson_count', lesson_count
  );
end;
$$;

revoke all on function public.academy_complete_lesson(uuid) from public, anon;
grant execute on function public.academy_complete_lesson(uuid) to authenticated;
