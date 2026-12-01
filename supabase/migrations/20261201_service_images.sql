-- DLA service photo upload support.
-- Run this migration once in the Supabase SQL Editor.
alter table public.dla_services
  add column if not exists service_images text[] not null default '{}';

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
