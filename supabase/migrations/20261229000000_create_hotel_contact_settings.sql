create table if not exists public.hotel_contact_settings (
  id text primary key check (id = 'hotel'),
  hotel_name text not null check (length(trim(hotel_name)) > 0),
  address text not null check (length(trim(address)) > 0),
  landline text not null check (length(trim(landline)) > 0),
  mobile text not null check (length(trim(mobile)) > 0),
  email text not null check (length(trim(email)) > 0),
  whatsapp text not null check (length(trim(whatsapp)) > 0),
  updated_at timestamptz not null default now()
);

insert into public.hotel_contact_settings (
  id, hotel_name, address, landline, mobile, email, whatsapp
)
values (
  'hotel',
  'Hotel Hiland',
  '1784, Rajdanga Main Road, Beside Hotel VIVANTA,Kolkata, Kolkata - 700107, West Bengal, India.',
  '033-2441-8292',
  '9903242407',
  'resv.hotelhiland@yahoo.in',
  '+91 9903242407'
)
on conflict (id) do nothing;

revoke insert, update, delete on table public.hotel_contact_settings from public, anon;
grant select on table public.hotel_contact_settings to anon, authenticated;
grant update on table public.hotel_contact_settings to authenticated;

alter table public.hotel_contact_settings enable row level security;

drop policy if exists "Anyone can read hotel contact settings" on public.hotel_contact_settings;
create policy "Anyone can read hotel contact settings"
  on public.hotel_contact_settings for select to anon, authenticated
  using (true);

drop policy if exists "Admins can update hotel contact settings" on public.hotel_contact_settings;
create policy "Admins can update hotel contact settings"
  on public.hotel_contact_settings for update to authenticated
  using (exists (
    select 1 from public.admin_users
    where admin_users.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.admin_users
    where admin_users.user_id = (select auth.uid())
  ));
