-- Table privileges are required before PostgreSQL evaluates the RLS policies.
-- Keep anonymous access read-only; RLS limits public reads to active FAQs.
revoke insert, update, delete on table public.faqs from public, anon;
grant select on table public.faqs to anon, authenticated;
grant insert, update, delete on table public.faqs to authenticated;

alter table public.faqs enable row level security;

drop policy if exists "Anyone can read active FAQs" on public.faqs;
create policy "Anyone can read active FAQs"
  on public.faqs for select to anon, authenticated
  using (is_active = true);

drop policy if exists "Admins can read all FAQs" on public.faqs;
create policy "Admins can read all FAQs"
  on public.faqs for select to authenticated
  using (exists (
    select 1 from public.admin_users
    where admin_users.user_id = (select auth.uid())
  ));

drop policy if exists "Admins can insert FAQs" on public.faqs;
create policy "Admins can insert FAQs"
  on public.faqs for insert to authenticated
  with check (exists (
    select 1 from public.admin_users
    where admin_users.user_id = (select auth.uid())
  ));

drop policy if exists "Admins can update FAQs" on public.faqs;
create policy "Admins can update FAQs"
  on public.faqs for update to authenticated
  using (exists (
    select 1 from public.admin_users
    where admin_users.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.admin_users
    where admin_users.user_id = (select auth.uid())
  ));

drop policy if exists "Admins can delete FAQs" on public.faqs;
create policy "Admins can delete FAQs"
  on public.faqs for delete to authenticated
  using (exists (
    select 1 from public.admin_users
    where admin_users.user_id = (select auth.uid())
  ));
