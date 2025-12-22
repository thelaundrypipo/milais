-- Create a table to store the homepage banner settings
-- Run this once to provision the table.
create table if not exists public.home_banners (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,               -- e.g. 'home'
  headline text not null,                 -- banner text
  image_url text,                         -- background image URL
  active boolean not null default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Minimal RLS: public can read; writes go through server actions (service role).
alter table public.home_banners enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies p where p.tablename = 'home_banners' and p.policyname = 'Public read home banner'
  ) then
    create policy "Public read home banner"
    on public.home_banners
    for select
    using (true);
  end if;
end$$;

-- Optional: Seed a default row if none exists
insert into public.home_banners (key, headline, image_url, active)
select 'home', 'Raising Quality from Day One', '/images/poultry-banner-3.png', true
where not exists (select 1 from public.home_banners where key = 'home');
