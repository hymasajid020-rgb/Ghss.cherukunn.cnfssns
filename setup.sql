-- Run this in Supabase -> SQL Editor.
create table if not exists public.confessions (
  id uuid primary key default gen_random_uuid(),
  message text not null check (char_length(trim(message)) between 1 and 500),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.confessions enable row level security;

-- Anyone can submit a confession. New submissions are always unapproved.
drop policy if exists "Anyone can submit confessions" on public.confessions;
create policy "Anyone can submit confessions"
on public.confessions for insert
to anon, authenticated
with check (approved = false);

-- Everyone can read only approved confessions.
drop policy if exists "Public can read approved confessions" on public.confessions;
create policy "Public can read approved confessions"
on public.confessions for select
to anon, authenticated
using (approved = true);

-- Admins can read all submissions, approve/unapprove, and delete.
-- Set app_metadata.role = "admin" for each admin account in Supabase Auth.
drop policy if exists "Admins can read all confessions" on public.confessions;
create policy "Admins can read all confessions"
on public.confessions for select
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can update confessions" on public.confessions;
create policy "Admins can update confessions"
on public.confessions for update
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can delete confessions" on public.confessions;
create policy "Admins can delete confessions"
on public.confessions for delete
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
