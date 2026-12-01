
-- =========================================================
-- DLA ADMIN SUPERVISOR MIGRATION
-- Service review, approval workflow, supervisor audit history
-- Requires: supabase/supabase-migration.sql already applied.
-- Safe to run once; designed to be re-runnable.
-- =========================================================
begin;

-- Extend the service lifecycle without removing existing service data.
alter table public.dla_services drop constraint if exists dla_services_status_check;
alter table public.dla_services drop constraint if exists dla_services_status_valid;
alter table public.dla_services add constraint dla_services_status_valid
 check (status in ('draft','pending_review','active','paused','closed','rejected'));

alter table public.dla_services
 add column if not exists reviewer_note text,
 add column if not exists reviewed_by uuid references auth.users(id) on delete set null,
 add column if not exists reviewed_at timestamptz;

create index if not exists dla_services_review_queue_idx
 on public.dla_services(status, created_at desc);
create index if not exists dla_services_provider_created_idx
 on public.dla_services(provider_id, created_at desc);

-- Enforce moderation at database level: providers cannot approve their own services.
create or replace function public.dla_enforce_service_review()
returns trigger language plpgsql security definer set search_path=public
as $$
begin
 if auth.uid() is not null and not public.dla_is_admin() then
   if tg_op='INSERT' then
     if new.status <> 'draft' then new.status := 'pending_review'; end if;
     new.reviewed_by := null;
     new.reviewed_at := null;
     new.reviewer_note := null;
   else
     if old.status='active' and new.status='paused' then
       new.status := 'paused';
     elsif old.status='draft' and new.status='draft' then
       new.status := 'draft';
     else
       new.status := 'pending_review';
     end if;
     new.reviewed_by := old.reviewed_by;
     new.reviewed_at := old.reviewed_at;
     new.reviewer_note := old.reviewer_note;
   end if;
 end if;
 new.updated_at := now();
 return new;
end;
$$;

drop trigger if exists dla_services_review_guard on public.dla_services;
create trigger dla_services_review_guard
before insert or update on public.dla_services
for each row execute function public.dla_enforce_service_review();

-- Supervisor review audit log.
create table if not exists public.dla_service_review_history (
 id uuid primary key default gen_random_uuid(),
 service_id uuid not null references public.dla_services(id) on delete cascade,
 old_status text,
 new_status text not null,
 reviewer_id uuid references auth.users(id) on delete set null,
 note text,
 created_at timestamptz not null default now()
);
create index if not exists dla_service_review_history_service_idx
 on public.dla_service_review_history(service_id, created_at desc);

alter table public.dla_service_review_history enable row level security;
grant select on public.dla_service_review_history to authenticated;

drop policy if exists "Admins read service review history" on public.dla_service_review_history;
create policy "Admins read service review history"
 on public.dla_service_review_history for select to authenticated
 using (public.dla_is_admin());

create or replace function public.dla_log_service_review()
returns trigger language plpgsql security definer set search_path=public
as $$
begin
 if new.status is distinct from old.status and public.dla_is_admin() then
   insert into public.dla_service_review_history(service_id,old_status,new_status,reviewer_id,note)
   values(new.id,old.status,new.status,auth.uid(),new.reviewer_note);
 end if;
 return new;
end;
$$;

drop trigger if exists dla_services_review_audit on public.dla_services;
create trigger dla_services_review_audit
after update on public.dla_services
for each row execute function public.dla_log_service_review();

-- Keep public visibility limited to approved services (legacy active status).
-- Providers and admins can still see their own / managed records under existing policies.
-- Ensure the required browser roles have table privileges; RLS remains authoritative.
grant select, insert, update, delete on public.dla_services to authenticated;
grant select on public.dla_services to anon;
grant select, insert, update, delete on public.dla_service_private_locations to authenticated;

-- Verification reviewers need UPDATE permission as well as the RLS policy.
grant select, insert, update on public.dla_verification_submissions to authenticated;

commit;

-- After applying this migration:
-- 1) New non-draft service submissions are saved as pending_review.
-- 2) Admin approval changes status to active (public listing).
-- 3) Rejection changes status to rejected (not publicly listed).
-- 4) Provider edits to a previously approved service return it to pending_review.
-- 5) Admin status changes are recorded in dla_service_review_history.
