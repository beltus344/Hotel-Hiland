create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null check (length(trim(question)) > 0),
  answer text not null check (length(trim(answer)) > 0),
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists faqs_public_order_idx
  on public.faqs (display_order, created_at);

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
