-- Wedly — Supabase schema (002): invitations belong to users
-- Run in the Supabase SQL editor AFTER 001_invitations.sql.
-- Run this even if 001 was already applied; it only adds a column and
-- replaces the insert policy (it does not recreate any table).

-- 1. Owner column. Nullable so guest (not logged in) invitations keep
--    working: they are stored with user_id = NULL.
alter table public.invitations
  add column if not exists user_id uuid references auth.users (id) on delete cascade;

create index if not exists invitations_user_id_idx on public.invitations (user_id);

-- 2. RLS: keep public invitations readable by anyone (001 policy stays),
--    and give owners full access to their own rows.
drop policy if exists "owners can read own invitations" on public.invitations;
create policy "owners can read own invitations"
  on public.invitations for select using (auth.uid() = user_id);

drop policy if exists "owners can update own invitations" on public.invitations;
create policy "owners can update own invitations"
  on public.invitations for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "owners can delete own invitations" on public.invitations;
create policy "owners can delete own invitations"
  on public.invitations for delete using (auth.uid() = user_id);

-- 3. Insert: guests may insert with user_id NULL; logged-in users may
--    insert with user_id = their own id (or NULL). This replaces the
--    001 policy "anon can create invitations", which did not know users.
drop policy if exists "anon can create invitations" on public.invitations;
drop policy if exists "invitations insert" on public.invitations;
create policy "invitations insert"
  on public.invitations for insert
  with check (user_id is null or user_id = auth.uid());
