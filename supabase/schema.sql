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
