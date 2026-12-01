-- Run this migration once in Supabase SQL Editor to enable DLA provider service posts.
-- Full street address is stored separately from public service listings.
create table if not exists public.dla_services (
 id uuid primary key default gen_random_uuid(),
 provider_id uuid references auth.users(id) on delete set null,
 title text not null,
 description text not null default '',
 category text not null,
 price numeric(12,2) not null default 0 check(price>=0),
 currency text not null default 'USD',
 location_name text not null default '',
 country text not null default '',
 status text not null default 'draft' check(status in ('draft','active','paused','closed')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists dla_services_active_created_idx on public.dla_services(status,created_at desc);
create index if not exists dla_services_category_idx on public.dla_services(category);
alter table public.dla_services enable row level security;
alter table public.dla_services
 add column if not exists skills text not null default '',
 add column if not exists experience text not null default '',
 add column if not exists service_mode text not null default 'onsite' check(service_mode in ('onsite','online','both')),
 add column if not exists pricing_unit text not null default 'per_job';

drop policy if exists "Public can discover active services" on public.dla_services;
create policy "Public can discover active services" on public.dla_services
 for select to anon,authenticated using(status='active' or auth.uid()=provider_id);
drop policy if exists "Providers can publish own services" on public.dla_services;
create policy "Providers can publish own services" on public.dla_services
 for insert to authenticated with check(auth.uid()=provider_id);
drop policy if exists "Providers can update own services" on public.dla_services;
create policy "Providers can update own services" on public.dla_services
 for update to authenticated using(auth.uid()=provider_id) with check(auth.uid()=provider_id);
drop policy if exists "Providers can delete own services" on public.dla_services;
create policy "Providers can delete own services" on public.dla_services
 for delete to authenticated using(auth.uid()=provider_id);

create table if not exists public.dla_service_private_locations (
 service_id uuid primary key references public.dla_services(id) on delete cascade,
 provider_id uuid not null references auth.users(id) on delete cascade,
 address_line1 text not null default '',
 address_line2 text not null default '',
 city text not null default '',
 state_region text not null default '',
 district_county text not null default '',
 locality_village text not null default '',
 thana_upazila text not null default '',
 post_office text not null default '',
 postal_code text not null default '',
 country text not null default '',
 updated_at timestamptz not null default now()
);
alter table public.dla_service_private_locations enable row level security;
drop policy if exists "Providers manage own private service locations" on public.dla_service_private_locations;
create policy "Providers manage own private service locations" on public.dla_service_private_locations
 for all to authenticated using(auth.uid()=provider_id) with check(auth.uid()=provider_id);
