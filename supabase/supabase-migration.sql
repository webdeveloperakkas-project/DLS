-- =========================================================
-- DLA (Daily Life Assistant) - CONSOLIDATED DATABASE MIGRATION
-- Existing CMS tables and dla-media bucket are preserved.
-- Run this complete script once in Supabase SQL Editor.
-- =========================================================

begin;

create extension if not exists pgcrypto;

-- ---------------------------------------------------------
-- 1. ADMIN ACCESS
-- ---------------------------------------------------------

create table if not exists public.dla_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.dla_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.dla_admins
    where user_id = auth.uid()
  );
$$;

alter table public.dla_admins enable row level security;

drop policy if exists "Admins can read admin roster" on public.dla_admins;
create policy "Admins can read admin roster"
on public.dla_admins
for select to authenticated
using (public.dla_is_admin());


-- ---------------------------------------------------------
-- 2. EXISTING CMS TABLES - PRESERVE AND SECURE
-- ---------------------------------------------------------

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

alter table public.dla_categories enable row level security;
alter table public.dla_languages enable row level security;
alter table public.dla_media enable row level security;
alter table public.dla_site_content enable row level security;

drop policy if exists "Public can read active categories" on public.dla_categories;
create policy "Public can read active categories"
on public.dla_categories for select to anon, authenticated
using (is_active or public.dla_is_admin());

drop policy if exists "Admins manage categories" on public.dla_categories;
create policy "Admins manage categories"
on public.dla_categories for all to authenticated
using (public.dla_is_admin())
with check (public.dla_is_admin());

drop policy if exists "Public can read active languages" on public.dla_languages;
create policy "Public can read active languages"
on public.dla_languages for select to anon, authenticated
using (is_active or public.dla_is_admin());

drop policy if exists "Admins manage languages" on public.dla_languages;
create policy "Admins manage languages"
on public.dla_languages for all to authenticated
using (public.dla_is_admin())
with check (public.dla_is_admin());

drop policy if exists "Public can read media" on public.dla_media;
create policy "Public can read media"
on public.dla_media for select to anon, authenticated
using (true);

drop policy if exists "Admins manage media" on public.dla_media;
create policy "Admins manage media"
on public.dla_media for all to authenticated
using (public.dla_is_admin())
with check (public.dla_is_admin());

drop policy if exists "Public can read published content" on public.dla_site_content;
create policy "Public can read published content"
on public.dla_site_content for select to anon, authenticated
using (published or public.dla_is_admin());

drop policy if exists "Admins manage content" on public.dla_site_content;
create policy "Admins manage content"
on public.dla_site_content for all to authenticated
using (public.dla_is_admin())
with check (public.dla_is_admin());


-- ---------------------------------------------------------
-- 3. PROFILE TABLE
-- Admin Panel section: Profiles
-- Display order: created_at, user_id, full_name, ...
-- ---------------------------------------------------------

create table if not exists public.dla_profiles (
  created_at timestamptz not null default now(),
  user_id uuid primary key references auth.users(id) on delete cascade,

  first_name text not null default '',
  last_name text not null default '',
  full_name text not null default '',

  phone text not null default '',
  country text not null default '',
  language_code text not null default 'en',

  identity_verification_status text not null default 'unverified'
    check (
      identity_verification_status in (
        'unverified', 'pending', 'verified', 'rejected'
      )
    ),

  address_verification_status text not null default 'unverified'
    check (
      address_verification_status in (
        'unverified', 'pending', 'verified', 'rejected'
      )
    ),

  updated_at timestamptz not null default now()
);

alter table public.dla_profiles
  add column if not exists first_name text not null default '',
  add column if not exists last_name text not null default '',
  add column if not exists full_name text not null default '',
  add column if not exists phone text not null default '',
  add column if not exists country text not null default '',
  add column if not exists language_code text not null default 'en',
  add column if not exists identity_verification_status text not null default 'unverified',
  add column if not exists address_verification_status text not null default 'unverified',
  add column if not exists updated_at timestamptz not null default now();

alter table public.dla_profiles enable row level security;

grant select, update on public.dla_profiles to authenticated;

drop policy if exists "Users can read own profile" on public.dla_profiles;
create policy "Users can read own profile"
on public.dla_profiles for select to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can update own profile" on public.dla_profiles;
create policy "Users can update own profile"
on public.dla_profiles for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Admins can read all profiles" on public.dla_profiles;
create policy "Admins can read all profiles"
on public.dla_profiles for select to authenticated
using (public.dla_is_admin());

drop policy if exists "Admins can manage profiles" on public.dla_profiles;
create policy "Admins can manage profiles"
on public.dla_profiles for all to authenticated
using (public.dla_is_admin())
with check (public.dla_is_admin());


-- Prevent users from changing their own verification decisions.
create or replace function public.dla_protect_profile_verification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() = old.user_id and not public.dla_is_admin() then
    new.identity_verification_status := old.identity_verification_status;
    new.address_verification_status := old.address_verification_status;
  end if;

  return new;
end;
$$;

drop trigger if exists dla_profile_verification_protection
on public.dla_profiles;

create trigger dla_profile_verification_protection
before update on public.dla_profiles
for each row
execute function public.dla_protect_profile_verification();


-- Automatically create a profile when an Auth account is created.
create or replace function public.dla_create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  metadata jsonb;
begin
  metadata := coalesce(new.raw_user_meta_data, '{}'::jsonb);

  insert into public.dla_profiles (
    created_at,
    user_id,
    first_name,
    last_name,
    full_name,
    phone
  )
  values (
    new.created_at,
    new.id,
    coalesce(metadata->>'first_name', ''),
    coalesce(metadata->>'last_name', ''),
    coalesce(
      metadata->>'full_name',
      concat_ws(
        ' ',
        metadata->>'first_name',
        metadata->>'last_name'
      )
    ),
    coalesce(new.phone, metadata->>'phone', '')
  )
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists dla_auth_user_profile_created on auth.users;

create trigger dla_auth_user_profile_created
after insert on auth.users
for each row
execute function public.dla_create_profile_for_new_user();


-- Create profiles for existing Auth users too.
insert into public.dla_profiles (
  created_at,
  user_id,
  first_name,
  last_name,
  full_name,
  phone
)
select
  u.created_at,
  u.id,
  coalesce(u.raw_user_meta_data->>'first_name', ''),
  coalesce(u.raw_user_meta_data->>'last_name', ''),
  coalesce(
    u.raw_user_meta_data->>'full_name',
    concat_ws(
      ' ',
      u.raw_user_meta_data->>'first_name',
      u.raw_user_meta_data->>'last_name'
    )
  ),
  coalesce(u.phone, u.raw_user_meta_data->>'phone', '')
from auth.users u
on conflict (user_id) do nothing;


-- ---------------------------------------------------------
-- 4. CUSTOMER JOB REQUESTS
-- ---------------------------------------------------------

create table if not exists public.dla_jobs (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references auth.users(id) on delete set null,

  title text not null,
  description text not null default '',
  category text not null,

  budget numeric(12,2) not null default 0 check (budget >= 0),
  currency text not null default 'USD',

  location_name text not null default '',
  country text not null default '',

  latitude double precision,
  longitude double precision,

  status text not null default 'open'
    check (status in ('draft', 'open', 'paused', 'closed')),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint dla_jobs_latitude_range
    check (latitude is null or latitude between -90 and 90),

  constraint dla_jobs_longitude_range
    check (longitude is null or longitude between -180 and 180)
);

create index if not exists dla_jobs_open_created_idx
on public.dla_jobs(status, created_at desc);

create index if not exists dla_jobs_category_idx
on public.dla_jobs(category);

alter table public.dla_jobs enable row level security;

drop policy if exists "Public can discover open jobs" on public.dla_jobs;
create policy "Public can discover open jobs"
on public.dla_jobs for select to anon, authenticated
using (status = 'open' or auth.uid() = customer_id or public.dla_is_admin());

drop policy if exists "Customers can publish own jobs" on public.dla_jobs;
create policy "Customers can publish own jobs"
on public.dla_jobs for insert to authenticated
with check (auth.uid() = customer_id);

drop policy if exists "Customers can update own jobs" on public.dla_jobs;
create policy "Customers can update own jobs"
on public.dla_jobs for update to authenticated
using (auth.uid() = customer_id or public.dla_is_admin())
with check (auth.uid() = customer_id or public.dla_is_admin());

drop policy if exists "Customers can delete own jobs" on public.dla_jobs;
create policy "Customers can delete own jobs"
on public.dla_jobs for delete to authenticated
using (auth.uid() = customer_id or public.dla_is_admin());


-- ---------------------------------------------------------
-- 5. PROVIDER SERVICES
-- ---------------------------------------------------------

create table if not exists public.dla_services (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid references auth.users(id) on delete set null,

  title text not null,
  description text not null default '',
  category text not null,

  price numeric(12,2) not null default 0 check (price >= 0),
  currency text not null default 'USD',

  location_name text not null default '',
  country text not null default '',

  status text not null default 'draft'
    check (status in ('draft', 'active', 'paused', 'closed')),

  skills text not null default '',
  experience text not null default '',
  service_mode text not null default 'onsite'
    check (service_mode in ('onsite', 'online', 'both')),
  pricing_unit text not null default 'per_job',

  service_images text[] not null default '{}',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.dla_services
  add column if not exists skills text not null default '',
  add column if not exists experience text not null default '',
  add column if not exists service_mode text not null default 'onsite',
  add column if not exists pricing_unit text not null default 'per_job',
  add column if not exists service_images text[] not null default '{}';

create index if not exists dla_services_active_created_idx
on public.dla_services(status, created_at desc);

create index if not exists dla_services_category_idx
on public.dla_services(category);

alter table public.dla_services enable row level security;

drop policy if exists "Public can discover active services" on public.dla_services;
create policy "Public can discover active services"
on public.dla_services for select to anon, authenticated
using (
  status = 'active'
  or auth.uid() = provider_id
  or public.dla_is_admin()
);

drop policy if exists "Providers can publish own services" on public.dla_services;
create policy "Providers can publish own services"
on public.dla_services for insert to authenticated
with check (auth.uid() = provider_id);

drop policy if exists "Providers can update own services" on public.dla_services;
create policy "Providers can update own services"
on public.dla_services for update to authenticated
using (auth.uid() = provider_id or public.dla_is_admin())
with check (auth.uid() = provider_id or public.dla_is_admin());

drop policy if exists "Providers can delete own services" on public.dla_services;
create policy "Providers can delete own services"
on public.dla_services for delete to authenticated
using (auth.uid() = provider_id or public.dla_is_admin());


-- ---------------------------------------------------------
-- 6. PRIVATE SERVICE LOCATIONS
-- ---------------------------------------------------------

create table if not exists public.dla_service_private_locations (
  service_id uuid primary key
    references public.dla_services(id) on delete cascade,

  provider_id uuid not null
    references auth.users(id) on delete cascade,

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

drop policy if exists "Providers manage own private service locations"
on public.dla_service_private_locations;

create policy "Providers manage own private service locations"
on public.dla_service_private_locations for all to authenticated
using (auth.uid() = provider_id or public.dla_is_admin())
with check (auth.uid() = provider_id or public.dla_is_admin());


-- ---------------------------------------------------------
-- 7. VERIFICATION SUBMISSIONS
-- Sensitive verification information stays separate.
-- ---------------------------------------------------------

create table if not exists public.dla_verification_submissions (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
    references auth.users(id) on delete cascade,

  verification_type text not null
    check (verification_type in ('identity', 'address')),

  details jsonb not null default '{}'::jsonb,
  file_paths text[] not null default '{}',

  status text not null default 'pending'
    check (
      status in (
        'pending',
        'approved',
        'rejected',
        'needs_more_information'
      )
    ),

  reviewer_note text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists dla_verification_user_created_idx
on public.dla_verification_submissions(user_id, created_at desc);

alter table public.dla_verification_submissions enable row level security;

grant select, insert, update on public.dla_verification_submissions to authenticated;

drop policy if exists "Users can view own verification submissions"
on public.dla_verification_submissions;

create policy "Users can view own verification submissions"
on public.dla_verification_submissions for select to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can submit own verification"
on public.dla_verification_submissions;

create policy "Users can submit own verification"
on public.dla_verification_submissions for insert to authenticated
with check (auth.uid() = user_id and status = 'pending');

drop policy if exists "Admins can review verification submissions"
on public.dla_verification_submissions;

create policy "Admins can review verification submissions"
on public.dla_verification_submissions for select to authenticated
using (public.dla_is_admin());

drop policy if exists "Admins can update verification decisions"
on public.dla_verification_submissions;

create policy "Admins can update verification decisions"
on public.dla_verification_submissions for update to authenticated
using (public.dla_is_admin())
with check (public.dla_is_admin());


-- ---------------------------------------------------------
-- 8. SUPABASE STORAGE BUCKETS
-- ---------------------------------------------------------

-- Public images: service photos and public website media.
insert into storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
)
values (
  'dla-media',
  'dla-media',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set
  public = true,
  file_size_limit = 8388608,
  allowed_mime_types = excluded.allowed_mime_types;

-- Private documents: ID, passport, selfie and address verification.
insert into storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
)
values (
  'dla-private-verification',
  'dla-private-verification',
  false,
  8388608,
  array['image/jpeg', 'image/png', 'application/pdf']
)
on conflict (id) do update
set
  public = false,
  file_size_limit = 8388608,
  allowed_mime_types = excluded.allowed_mime_types;


-- Public read for public media.
drop policy if exists "Public read DLA media" on storage.objects;
create policy "Public read DLA media"
on storage.objects for select to anon, authenticated
using (bucket_id = 'dla-media');

-- Admin media management.
drop policy if exists "Admins upload DLA media" on storage.objects;
create policy "Admins upload DLA media"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'dla-media'
  and public.dla_is_admin()
);

drop policy if exists "Admins update DLA media" on storage.objects;
create policy "Admins update DLA media"
on storage.objects for update to authenticated
using (
  bucket_id = 'dla-media'
  and public.dla_is_admin()
)
with check (
  bucket_id = 'dla-media'
  and public.dla_is_admin()
);

drop policy if exists "Admins delete DLA media" on storage.objects;
create policy "Admins delete DLA media"
on storage.objects for delete to authenticated
using (
  bucket_id = 'dla-media'
  and public.dla_is_admin()
);

-- Providers can manage their own service photos.
drop policy if exists "Providers upload own service photos" on storage.objects;
create policy "Providers upload own service photos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'dla-media'
  and (storage.foldername(name))[1] = auth.uid()::text
  and (storage.foldername(name))[2] = 'services'
);

drop policy if exists "Providers update own service photos" on storage.objects;
create policy "Providers update own service photos"
on storage.objects for update to authenticated
using (
  bucket_id = 'dla-media'
  and (storage.foldername(name))[1] = auth.uid()::text
  and (storage.foldername(name))[2] = 'services'
)
with check (
  bucket_id = 'dla-media'
  and (storage.foldername(name))[1] = auth.uid()::text
  and (storage.foldername(name))[2] = 'services'
);

drop policy if exists "Providers delete own service photos" on storage.objects;
create policy "Providers delete own service photos"
on storage.objects for delete to authenticated
using (
  bucket_id = 'dla-media'
  and (storage.foldername(name))[1] = auth.uid()::text
  and (storage.foldername(name))[2] = 'services'
);

-- Users can upload/read/delete only their own private verification files.
drop policy if exists "Users can upload own private verification files" on storage.objects;
create policy "Users can upload own private verification files"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'dla-private-verification'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users can read own private verification files" on storage.objects;
create policy "Users can read own private verification files"
on storage.objects for select to authenticated
using (
  bucket_id = 'dla-private-verification'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users can delete own private verification files" on storage.objects;
create policy "Users can delete own private verification files"
on storage.objects for delete to authenticated
using (
  bucket_id = 'dla-private-verification'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- Admins can review private verification documents.
drop policy if exists "Admins can read private verification files" on storage.objects;
create policy "Admins can read private verification files"
on storage.objects for select to authenticated
using (
  bucket_id = 'dla-private-verification'
  and public.dla_is_admin()
);

drop policy if exists "Admins can delete private verification files" on storage.objects;
create policy "Admins can delete private verification files"
on storage.objects for delete to authenticated
using (
  bucket_id = 'dla-private-verification'
  and public.dla_is_admin()
);


-- ---------------------------------------------------------
-- 9. IMAGE PROVIDER SETTINGS FOR ADMIN PANEL
-- Provider selection: supabase or cloudinary.
-- Never store Cloudinary API Secret in this table.
-- ---------------------------------------------------------

create table if not exists public.dla_storage_settings (
  setting_key text primary key default 'default'
    check (setting_key = 'default'),

  active_provider text not null default 'supabase'
    check (active_provider in ('supabase', 'cloudinary')),

  cloudinary_cloud_name text not null default '',
  cloudinary_upload_folder text not null default 'dla',

  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.dla_storage_settings enable row level security;

drop policy if exists "Admins manage image provider settings"
on public.dla_storage_settings;

create policy "Admins manage image provider settings"
on public.dla_storage_settings for all to authenticated
using (public.dla_is_admin())
with check (public.dla_is_admin());

grant select, insert, update, delete
on public.dla_storage_settings to authenticated;

insert into public.dla_storage_settings (setting_key, active_provider)
values ('default', 'supabase')
on conflict (setting_key) do nothing;


-- ---------------------------------------------------------
-- 10. INITIAL CMS SEEDS
-- Existing records are not overwritten.
-- ---------------------------------------------------------

insert into public.dla_categories (
  name, description, icon, href, sort_order
)
values
  ('Home & Repairs', 'Home maintenance and fixes', '⌂', '#services', 1),
  ('Elderly & Family Care', 'Thoughtful support for loved ones', '♡', '#services', 2),
  ('Shopping & Errands', 'Daily tasks taken care of', '🛍', '#services', 3),
  ('Personal Assistant', 'Reliable help for busy days', '✦', '#services', 4),
  ('Companion Support', 'Company and practical assistance', '↗', '#services', 5),
  ('Daily Life Assistance', 'Flexible help that fits your day', '▦', '#services', 6)
on conflict do nothing;

insert into public.dla_languages (
  name, code, native_name, is_active, is_default
)
values
  ('English', 'en', 'English', true, true),
  ('Bangla', 'bn', 'বাংলা', true, false)
on conflict (code) do nothing;


commit;

-- =========================================================
-- MIGRATION COMPLETE
-- After creating your first admin account, grant admin access:
--
-- insert into public.dla_admins (user_id)
-- values ('YOUR_AUTH_USER_UUID');
--
-- =========================================================
