-- =============================================
-- 002: Migrate user_id columns & RLS from Supabase Auth UUID to Clerk Text IDs
-- Run this in Supabase SQL Editor after 001_init_schema.sql
-- =============================================

-- 1. Drop old policies that depend on user_id / id
drop policy if exists "own_profile" on public.profiles;
drop policy if exists "own_orders" on public.orders;
drop policy if exists "own_servers" on public.servers;
drop policy if exists "own_metrics" on public.server_metrics;
drop policy if exists "own_metrics_insert" on public.server_metrics;
drop policy if exists "own_invoices" on public.invoices;
drop policy if exists "own_tickets" on public.tickets;
drop policy if exists "own_messages" on public.ticket_messages;

-- 2. Drop old Supabase auth trigger & foreign keys to auth.users
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();

alter table public.profiles drop constraint if exists profiles_id_fkey;
alter table public.orders drop constraint if exists orders_user_id_fkey;
alter table public.servers drop constraint if exists servers_user_id_fkey;
alter table public.invoices drop constraint if exists invoices_user_id_fkey;
alter table public.tickets drop constraint if exists tickets_user_id_fkey;
alter table public.ticket_messages drop constraint if exists ticket_messages_sender_id_fkey;

-- 3. Convert user ID columns from uuid to text (Clerk IDs look like 'user_2abc...')
alter table public.profiles alter column id type text using id::text;
alter table public.orders alter column user_id type text using user_id::text;
alter table public.servers alter column user_id type text using user_id::text;
alter table public.invoices alter column user_id type text using user_id::text;
alter table public.tickets alter column user_id type text using user_id::text;
alter table public.ticket_messages alter column sender_id type text using sender_id::text;

-- 4. Recreate RLS policies using Clerk JWT 'sub' claim
create policy "own_profile" on public.profiles
  for all using ((auth.jwt() ->> 'sub') = id)
  with check ((auth.jwt() ->> 'sub') = id);

create policy "own_orders" on public.orders
  for all using ((auth.jwt() ->> 'sub') = user_id)
  with check ((auth.jwt() ->> 'sub') = user_id);

create policy "own_servers" on public.servers
  for all using ((auth.jwt() ->> 'sub') = user_id)
  with check ((auth.jwt() ->> 'sub') = user_id);

create policy "own_metrics" on public.server_metrics
  for select using (
    exists (
      select 1 from public.servers s
      where s.id = server_id and s.user_id = (auth.jwt() ->> 'sub')
    )
  );

create policy "own_metrics_insert" on public.server_metrics
  for insert with check (
    exists (
      select 1 from public.servers s
      where s.id = server_id and s.user_id = (auth.jwt() ->> 'sub')
    )
  );

create policy "own_invoices" on public.invoices
  for all using ((auth.jwt() ->> 'sub') = user_id)
  with check ((auth.jwt() ->> 'sub') = user_id);

create policy "own_tickets" on public.tickets
  for all using ((auth.jwt() ->> 'sub') = user_id)
  with check ((auth.jwt() ->> 'sub') = user_id);

create policy "own_messages" on public.ticket_messages
  for all using (
    exists (
      select 1 from public.tickets t
      where t.id = ticket_id and t.user_id = (auth.jwt() ->> 'sub')
    )
  )
  with check (
    exists (
      select 1 from public.tickets t
      where t.id = ticket_id and t.user_id = (auth.jwt() ->> 'sub')
    )
  );
