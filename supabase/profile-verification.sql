-- DLA private customer verification storage and submission records.
-- Run this migration in Supabase SQL Editor before accepting verification submissions.

create table if not exists public.dla_verification_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  verification_type text not null check (verification_type in ('identity','address')),
  details jsonb not null default '{}'::jsonb,
  file_paths text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending','approved','rejected','needs_more_information')),
  reviewer_note text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists dla_verification_user_created_idx
  on public.dla_verification_submissions(user_id, created_at desc);

alter table public.dla_verification_submissions enable row level security;
grant select, insert, update on public.dla_verification_submissions to authenticated;

drop policy if exists "Users can view own verification submissions" on public.dla_verification_submissions;
create policy "Users can view own verification submissions"
  on public.dla_verification_submissions for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can submit own verification" on public.dla_verification_submissions;
create policy "Users can submit own verification"
  on public.dla_verification_submissions for insert to authenticated
  with check (auth.uid() = user_id and status = 'pending');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('dla-private-verification','dla-private-verification',false,8388608,
        array['image/jpeg','image/png','application/pdf'])
on conflict (id) do update
set public = false,
    file_size_limit = 8388608,
    allowed_mime_types = excluded.allowed_mime_types;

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

-- No public-read policy is created for this bucket. Verification documents
-- and selfie images must never be stored in the public dla-media bucket.

drop policy if exists "Admins can review verification submissions" on public.dla_verification_submissions;
create policy "Admins can review verification submissions"
  on public.dla_verification_submissions for select to authenticated
  using (public.dla_is_admin());

drop policy if exists "Admins can update verification decisions" on public.dla_verification_submissions;
create policy "Admins can update verification decisions"
  on public.dla_verification_submissions for update to authenticated
  using (public.dla_is_admin())
  with check (public.dla_is_admin());
