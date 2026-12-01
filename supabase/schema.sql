-- DLA CMS schema. Run in Supabase SQL Editor after creating your project.
create extension if not exists pgcrypto;
create table if not exists public.dla_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.dla_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text default '',
  icon text default '◈',
  href text not null default '#services',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.dla_languages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  native_name text default '',
  is_active boolean not null default true,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.dla_media (
  slot text primary key,
  public_url text not null,
  storage_path text not null,
  updated_at timestamptz not null default now()
);
create table if not exists public.dla_site_content (
  content_key text primary key,
  content_value text not null default '',
  published boolean not null default true,
  updated_at timestamptz not null default now()
);
create or replace function public.dla_is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.dla_admins where user_id = auth.uid()); $$;
alter table public.dla_admins enable row level security;
alter table public.dla_categories enable row level security;
alter table public.dla_languages enable row level security;
alter table public.dla_media enable row level security;
alter table public.dla_site_content enable row level security;
create policy "Admins can read admin roster" on public.dla_admins for select to authenticated using (public.dla_is_admin());
create policy "Public can read active categories" on public.dla_categories for select to anon, authenticated using (is_active or public.dla_is_admin());
create policy "Admins manage categories" on public.dla_categories for all to authenticated using (public.dla_is_admin()) with check (public.dla_is_admin());
create policy "Public can read active languages" on public.dla_languages for select to anon, authenticated using (is_active or public.dla_is_admin());
create policy "Admins manage languages" on public.dla_languages for all to authenticated using (public.dla_is_admin()) with check (public.dla_is_admin());
create policy "Public can read media" on public.dla_media for select to anon, authenticated using (true);
create policy "Admins manage media" on public.dla_media for all to authenticated using (public.dla_is_admin()) with check (public.dla_is_admin());
create policy "Public can read published content" on public.dla_site_content for select to anon, authenticated using (published or public.dla_is_admin());
create policy "Admins manage content" on public.dla_site_content for all to authenticated using (public.dla_is_admin()) with check (public.dla_is_admin());
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('dla-media','dla-media',true,8388608,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public=true,file_size_limit=8388608,allowed_mime_types=excluded.allowed_mime_types;
create policy "Public read DLA media" on storage.objects for select to anon, authenticated using (bucket_id='dla-media');
create policy "Admins upload DLA media" on storage.objects for insert to authenticated with check (bucket_id='dla-media' and public.dla_is_admin());
create policy "Admins update DLA media" on storage.objects for update to authenticated using (bucket_id='dla-media' and public.dla_is_admin()) with check (bucket_id='dla-media' and public.dla_is_admin());
create policy "Admins delete DLA media" on storage.objects for delete to authenticated using (bucket_id='dla-media' and public.dla_is_admin());
insert into public.dla_categories(name,description,icon,href,sort_order) values
('Home & Repairs','Home maintenance and fixes','⌂','#services',1),
('Elderly & Family Care','Thoughtful support for loved ones','♡','#services',2),
('Shopping & Errands','Daily tasks taken care of','🛍','#services',3),
('Personal Assistant','Reliable help for busy days','✦','#services',4),
('Companion Support','Company and practical assistance','↗','#services',5),
('Daily Life Assistance','Flexible help that fits your day','▦','#services',6)
on conflict do nothing;
insert into public.dla_languages(name,code,native_name,is_active,is_default) values
('English','en','English',true,true),('Bangla','bn','বাংলা',true,false)
on conflict(code) do nothing;
-- After creating your first user in Authentication > Users, grant admin access:
-- insert into public.dla_admins(user_id) values ('AUTH_USER_UUID_HERE');

-- Customer-posted service requests for the public Find Jobs board.
create table if not exists public.dla_jobs (
 id uuid primary key default gen_random_uuid(),
 customer_id uuid references auth.users(id) on delete set null,
 title text not null, description text not null default '', category text not null,
 budget numeric(12,2) not null default 0 check (budget>=0),
 currency text not null default 'USD', location_name text not null default '', country text not null default '',
 latitude double precision, longitude double precision,
 status text not null default 'open' check(status in ('draft','open','paused','closed')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 constraint dla_jobs_latitude_range check(latitude is null or latitude between -90 and 90),
 constraint dla_jobs_longitude_range check(longitude is null or longitude between -180 and 180)
);
create index if not exists dla_jobs_open_created_idx on public.dla_jobs(status,created_at desc);
create index if not exists dla_jobs_category_idx on public.dla_jobs(category);
alter table public.dla_jobs enable row level security;
drop policy if exists "Public can discover open jobs" on public.dla_jobs;
create policy "Public can discover open jobs" on public.dla_jobs for select to anon,authenticated using(status='open');
drop policy if exists "Customers can publish own jobs" on public.dla_jobs;
create policy "Customers can publish own jobs" on public.dla_jobs for insert to authenticated with check(auth.uid()=customer_id);
drop policy if exists "Customers can update own jobs" on public.dla_jobs;
create policy "Customers can update own jobs" on public.dla_jobs for update to authenticated using(auth.uid()=customer_id) with check(auth.uid()=customer_id);

-- Provider-offered services shown together with customer job requests on the signed-in DLA homepage.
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
drop policy if exists "Public can discover active services" on public.dla_services;
create policy "Public can discover active services" on public.dla_services for select to anon,authenticated using(status='active');
drop policy if exists "Providers can publish own services" on public.dla_services;
create policy "Providers can publish own services" on public.dla_services for insert to authenticated with check(auth.uid()=provider_id);
drop policy if exists "Providers can update own services" on public.dla_services;
create policy "Providers can update own services" on public.dla_services for update to authenticated using(auth.uid()=provider_id) with check(auth.uid()=provider_id);

-- Provider service-posting fields and private international address storage.
alter table public.dla_services
 add column if not exists skills text not null default '',
 add column if not exists experience text not null default '',
 add column if not exists service_mode text not null default 'onsite' check(service_mode in ('onsite','online','both')),
 add column if not exists pricing_unit text not null default 'per_job';
drop policy if exists "Public can discover active services" on public.dla_services;
create policy "Public can discover active services" on public.dla_services for select to anon,authenticated using(status='active' or auth.uid()=provider_id);
drop policy if exists "Providers can publish own services" on public.dla_services;
create policy "Providers can publish own services" on public.dla_services for insert to authenticated with check(auth.uid()=provider_id);
drop policy if exists "Providers can update own services" on public.dla_services;
create policy "Providers can update own services" on public.dla_services for update to authenticated using(auth.uid()=provider_id) with check(auth.uid()=provider_id);
drop policy if exists "Providers can delete own services" on public.dla_services;
create policy "Providers can delete own services" on public.dla_services for delete to authenticated using(auth.uid()=provider_id);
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
create policy "Providers manage own private service locations" on public.dla_service_private_locations for all to authenticated using(auth.uid()=provider_id) with check(auth.uid()=provider_id);

-- Provider portfolio images for service listings.
alter table public.dla_services add column if not exists service_images text[] not null default '{}';
drop policy if exists "Providers upload own service photos" on storage.objects;
create policy "Providers upload own service photos" on storage.objects for insert to authenticated
with check(bucket_id='dla-media' and (storage.foldername(name))[1]=auth.uid()::text and (storage.foldername(name))[2]='services');
drop policy if exists "Providers update own service photos" on storage.objects;
create policy "Providers update own service photos" on storage.objects for update to authenticated
using(bucket_id='dla-media' and (storage.foldername(name))[1]=auth.uid()::text and (storage.foldername(name))[2]='services')
with check(bucket_id='dla-media' and (storage.foldername(name))[1]=auth.uid()::text and (storage.foldername(name))[2]='services');
drop policy if exists "Providers delete own service photos" on storage.objects;
create policy "Providers delete own service photos" on storage.objects for delete to authenticated
using(bucket_id='dla-media' and (storage.foldername(name))[1]=auth.uid()::text and (storage.foldername(name))[2]='services');
