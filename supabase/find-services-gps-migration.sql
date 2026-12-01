-- DLA Find Services: dynamic categories, private provider GPS and nearest-first discovery
-- Apply AFTER supabase/supabase-migration.sql and supabase/admin-supervisor-migration.sql.

create table if not exists public.dla_service_categories (
 id uuid primary key default gen_random_uuid(),
 name text not null unique,
 description text not null default '',
 icon text not null default '◈',
 is_active boolean not null default true,
 is_featured boolean not null default true,
 sort_order integer not null default 0,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.dla_service_categories enable row level security;
drop policy if exists "Public can read active service categories" on public.dla_service_categories;
create policy "Public can read active service categories" on public.dla_service_categories
 for select to anon,authenticated using (is_active or public.dla_is_admin());
drop policy if exists "Admins manage service categories" on public.dla_service_categories;
create policy "Admins manage service categories" on public.dla_service_categories
 for all to authenticated using (public.dla_is_admin()) with check (public.dla_is_admin());
grant select on public.dla_service_categories to anon,authenticated;
grant insert,update,delete on public.dla_service_categories to authenticated;

insert into public.dla_service_categories(name,description,icon,is_active,is_featured,sort_order) values
 ('Home & Repairs','Home care and maintenance','⌂',true,true,10),
 ('Elderly & Family Care','Support for loved ones','♡',true,true,20),
 ('Shopping & Errands','Everyday tasks and errands','▣',true,true,30),
 ('Personal Assistant','A helping hand each day','✦',true,true,40),
 ('Companion Support','Company and practical help','◎',true,true,50),
 ('Daily Life Assistance','Flexible help for daily living','✳',true,true,60),
 ('Computer & IT Services','Technology and IT support','⌘',true,false,70),
 ('Education & Tutoring','Learning and tutoring','▤',true,false,80),
 ('Business & Professional Services','Professional support','▧',true,false,90),
 ('Beauty & Personal Care','Personal care and beauty','✧',true,false,100),
 ('Transport & Delivery','Transport and delivery help','➜',true,false,110),
 ('Other Services','Other useful services','◈',true,false,120)
on conflict(name) do nothing;

-- Exact provider coordinates are private and are never returned by the public discovery function.
create table if not exists public.dla_service_geo_private (
 service_id uuid primary key references public.dla_services(id) on delete cascade,
 provider_id uuid not null references auth.users(id) on delete cascade,
 latitude double precision not null check(latitude between -90 and 90),
 longitude double precision not null check(longitude between -180 and 180),
 location_source text not null default 'provider_gps',
 updated_at timestamptz not null default now()
);
create index if not exists dla_service_geo_private_provider_idx on public.dla_service_geo_private(provider_id);
alter table public.dla_service_geo_private enable row level security;
drop policy if exists "Providers manage own service GPS" on public.dla_service_geo_private;
create policy "Providers manage own service GPS" on public.dla_service_geo_private
 for all to authenticated using(provider_id=auth.uid() or public.dla_is_admin())
 with check(provider_id=auth.uid() or public.dla_is_admin());
revoke all on public.dla_service_geo_private from anon, public;
grant select,insert,update,delete on public.dla_service_geo_private to authenticated;

create or replace function public.dla_find_nearby_services(
 p_lat double precision default null,p_lng double precision default null,
 p_category text default null,p_keyword text default null,p_limit integer default 100
)
returns table(id uuid,title text,description text,category text,price numeric,currency text,
 pricing_unit text,location_name text,country text,service_images text[],created_at timestamptz,distance_km double precision)
language sql stable security definer set search_path=public
as $$
 select s.id,s.title,s.description,s.category,s.price,s.currency,s.pricing_unit,
        s.location_name,s.country,s.service_images,s.created_at,
        case when p_lat between -90 and 90 and p_lng between -180 and 180 and g.latitude is not null
          then 6371*acos(greatest(-1.0,least(1.0,
            sin(radians(p_lat))*sin(radians(g.latitude))+
            cos(radians(p_lat))*cos(radians(g.latitude))*cos(radians(g.longitude-p_lng))
          ))) else null end
 from public.dla_services s
 left join public.dla_service_geo_private g on g.service_id=s.id
 join public.dla_service_categories c on lower(c.name)=lower(s.category) and c.is_active
 where s.status='active'
   and (p_category is null or lower(s.category)=lower(p_category))
   and (p_keyword is null or p_keyword='' or concat_ws(' ',s.title,s.description,s.category,s.skills,s.location_name,s.country) ilike '%'||p_keyword||'%')
 order by 12 asc nulls last,s.created_at desc
 limit greatest(1,least(coalesce(p_limit,100),500));
$$;
revoke all on function public.dla_find_nearby_services(double precision,double precision,text,text,integer) from public;
grant execute on function public.dla_find_nearby_services(double precision,double precision,text,text,integer) to anon,authenticated;
create index if not exists dla_services_active_category_created_idx on public.dla_services(category,created_at desc) where status='active';
comment on table public.dla_service_geo_private is 'Private provider GPS coordinates. Use dla_find_nearby_services for distance-only public discovery.';
