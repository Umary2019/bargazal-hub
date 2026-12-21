create or replace function public.academy_admin_list_users()
returns table (
  user_id uuid,
  email text,
  full_name text,
  role public.academy_role,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
begin
  if public.academy_role() is distinct from 'admin'::public.academy_role then
    raise exception 'Academy administrator access required';
  end if;

  return query
    select r.user_id, u.email, p.full_name, r.role, r.created_at
    from public.academy_user_roles r
    join auth.users u on u.id = r.user_id
    left join public.academy_profiles p on p.id = r.user_id
    order by r.created_at desc, u.email;
end;
$$;

create or replace function public.academy_admin_set_user_role(
  _user_id uuid,
  _role public.academy_role
)
returns void
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
begin
  if auth.uid() is null
    or public.academy_role() is distinct from 'admin'::public.academy_role then
    raise exception 'Academy administrator access required';
  end if;

  if _user_id is null or _role is null then
    raise exception 'A user and Academy role are required';
  end if;

  if _user_id = auth.uid() then
    raise exception 'You cannot change your own Academy role';
  end if;

  if not exists (select 1 from auth.users u where u.id = _user_id) then
    raise exception 'Academy account not found';
  end if;

  perform 1
  from public.academy_user_roles r
  where r.role = 'admin'
  for update;

  if _role <> 'admin'
    and exists (
      select 1
      from public.academy_user_roles r
      where r.user_id = _user_id
        and r.role = 'admin'
    )
    and (
      select count(*)
      from public.academy_user_roles r
      where r.role = 'admin'
    ) <= 1 then
    raise exception 'The last Academy administrator cannot be demoted';
  end if;

  insert into public.academy_user_roles (user_id, role)
  values (_user_id, _role)
  on conflict (user_id) do update set role = excluded.role;
end;
$$;

revoke all on function public.academy_admin_list_users()
  from public, anon;
grant execute on function public.academy_admin_list_users()
  to authenticated;

revoke all on function public.academy_admin_set_user_role(uuid, public.academy_role)
  from public, anon;
grant execute on function public.academy_admin_set_user_role(uuid, public.academy_role)
  to authenticated;
