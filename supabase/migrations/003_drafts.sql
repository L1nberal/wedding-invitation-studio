-- Wedly — Supabase schema (003): drafts belong to users
-- Run in the Supabase SQL editor AFTER 001_invitations.sql and 002_invitations_user_id.sql.
-- Logged-in users keep their editor drafts here instead of localStorage,
-- so one browser never shows another account's drafts.

create table if not exists public.drafts (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  template_slug text not null,
  content jsonb not null,
  design jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists drafts_user_id_updated_idx on public.drafts (user_id, updated_at desc);

alter table public.drafts enable row level security;

-- Owners can read, create, update and delete only their own drafts.
drop policy if exists "owners manage own drafts" on public.drafts;
create policy "owners manage own drafts"
  on public.drafts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Newer Supabase projects do not grant table privileges to API roles by default.
-- Without this, logged-in requests fail with 42501 before RLS is checked.
grant select, insert, update, delete on table public.drafts to authenticated;
