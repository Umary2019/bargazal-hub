create policy "users update own academy profile"
  on public.academy_profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());
