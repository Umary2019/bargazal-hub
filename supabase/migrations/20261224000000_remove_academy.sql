drop trigger if exists on_auth_user_academy_profile on auth.users;

do $$
begin
  if to_regclass('public.academy_applications') is not null then
    execute 'drop trigger if exists academy_application_validate_cohort on public.academy_applications';
    execute 'drop trigger if exists academy_application_paid_enrolment on public.academy_applications';
  end if;
end;
$$;

do $$
declare
  academy_policy record;
begin
  for academy_policy in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and left(tablename, 8) = 'academy_'
  loop
    execute format(
      'drop policy %I on %I.%I',
      academy_policy.policyname,
      academy_policy.schemaname,
      academy_policy.tablename
    );
  end loop;
end;
$$;

drop function if exists public.academy_admin_list_users();
drop function if exists public.academy_complete_lesson(uuid);
drop function if exists public.academy_validate_application_cohort();
drop function if exists public.academy_activate_paid_enrolment();
drop function if exists public.academy_settle_payment(text, integer, text, timestamptz);
drop function if exists public.academy_handle_profile();
drop function if exists public.handle_academy_profile();
drop function if exists public.academy_role();

do $$
begin
  if to_regtype('public.academy_role') is not null then
    execute 'drop function if exists public.academy_admin_set_user_role(uuid, public.academy_role)';
  end if;
end;
$$;

drop table if exists public.academy_lesson_progress;
drop table if exists public.academy_certificates;
drop table if exists public.academy_payments;
drop table if exists public.academy_assessment_submissions;
drop table if exists public.academy_attendance;
drop table if exists public.academy_assessments;
drop table if exists public.academy_applications;
drop table if exists public.academy_enrolments;
drop table if exists public.academy_cohorts;
drop table if exists public.academy_course_instructors;
drop table if exists public.academy_lessons;
drop table if exists public.academy_courses;
drop table if exists public.academy_user_roles;
drop table if exists public.academy_profiles;

drop type if exists public.academy_application_status;
drop type if exists public.academy_enrolment_status;
drop type if exists public.academy_payment_status;
drop type if exists public.academy_role;
