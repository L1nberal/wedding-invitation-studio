-- Wedly — Supabase schema (001)
-- Run in the Supabase SQL editor, or: supabase db push

create extension if not exists pgcrypto;

create table if not exists public.templates (
  id text primary key,
  slug text not null unique,
  name text not null,
  category text not null,
  description text not null default '',
  colors jsonb not null default '{}'::jsonb,
  layout text not null default 'classic',
  decorations jsonb not null default '[]'::jsonb,
  default_content jsonb not null default '{}'::jsonb,
  popular boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  template_slug text not null,
  content jsonb not null,
  design jsonb not null,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists invitations_slug_idx on public.invitations (slug);
create index if not exists invitations_template_slug_idx on public.invitations (template_slug);

-- Keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists invitations_set_updated_at on public.invitations;
create trigger invitations_set_updated_at
  before update on public.invitations
  for each row execute function public.set_updated_at();

-- Row Level Security
alter table public.templates enable row level security;
alter table public.invitations enable row level security;

-- Anyone (anon) can read templates and public invitations.
drop policy if exists "templates are publicly readable" on public.templates;
create policy "templates are publicly readable"
  on public.templates for select using (true);

drop policy if exists "public invitations are publicly readable" on public.invitations;
create policy "public invitations are publicly readable"
  on public.invitations for select using (is_public = true);

-- MVP: anon users may create public invitations (no auth in MVP).
-- Tighten this once Supabase Auth is enabled (see README).
drop policy if exists "anon can create invitations" on public.invitations;
create policy "anon can create invitations"
  on public.invitations for insert with check (is_public = true);

-- Newer Supabase projects do not grant table privileges to API roles by default.
-- Least privilege: guests (anon) can read and publish; owners' update/delete
-- is granted to authenticated only (see 002 for the matching RLS policies).
grant select on table public.templates to anon, authenticated;
grant select, insert on table public.invitations to anon;
grant select, insert, update, delete on table public.invitations to authenticated;
