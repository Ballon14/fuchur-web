-- =============================================
-- 004: Notifications table + Admin Role & Policies
-- Run this in Supabase SQL Editor
-- =============================================

-- 1. Add role column to profiles
alter table public.profiles
  add column if not exists role text not null default 'user';

-- 2. Notifications table
create table if not exists public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    text not null,
  title      text not null,
  message    text not null,
  type       text not null default 'info', -- info | success | warning | billing | ticket
  link       text,
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_created
  on public.notifications (user_id, created_at desc);

alter table public.notifications enable row level security;

drop policy if exists "own_notifications" on public.notifications;
create policy "own_notifications" on public.notifications
  for all using ((auth.jwt() ->> 'sub') = user_id)
  with check ((auth.jwt() ->> 'sub') = user_id);

-- 3. Helper function to check if current JWT user is an admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select (
    (auth.jwt() -> 'public_metadata' ->> 'role') = 'admin'
    or exists (
      select 1 from public.profiles p
      where p.id = (auth.jwt() ->> 'sub') and p.role = 'admin'
    )
  );
$$;

-- 4. Admin policies across management tables
drop policy if exists "admin_profiles_all" on public.profiles;
create policy "admin_profiles_all" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_plans_all" on public.plans;
create policy "admin_plans_all" on public.plans
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_orders_all" on public.orders;
create policy "admin_orders_all" on public.orders
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_servers_all" on public.servers;
create policy "admin_servers_all" on public.servers
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_invoices_all" on public.invoices;
create policy "admin_invoices_all" on public.invoices
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_tickets_all" on public.tickets;
create policy "admin_tickets_all" on public.tickets
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_ticket_messages_all" on public.ticket_messages;
create policy "admin_ticket_messages_all" on public.ticket_messages
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_notifications_insert" on public.notifications;
create policy "admin_notifications_insert" on public.notifications
  for insert with check (public.is_admin());

-- Enable Realtime on notifications
do $$ begin
  alter publication supabase_realtime add table public.notifications;
exception when duplicate_object then null; end $$;
