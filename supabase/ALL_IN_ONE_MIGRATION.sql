-- =============================================
-- FuchurCloud — ALL-IN-ONE SUPABASE UPDATE SCRIPT
-- Jalankan 1x di Supabase SQL Editor untuk mengaktifkan:
-- 1. Clerk Text User IDs + RLS (002)
-- 2. Harga Rupiah / IDR (003 + seed)
-- 3. Tabel Notifications + Role Admin & Policies (004)
-- =============================================

-- PART 1: Clerk Auth Compatibility
drop policy if exists "own_profile" on public.profiles;
drop policy if exists "own_orders" on public.orders;
drop policy if exists "own_servers" on public.servers;
drop policy if exists "own_metrics" on public.server_metrics;
drop policy if exists "own_metrics_insert" on public.server_metrics;
drop policy if exists "own_invoices" on public.invoices;
drop policy if exists "own_tickets" on public.tickets;
drop policy if exists "own_messages" on public.ticket_messages;

drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();

alter table public.profiles drop constraint if exists profiles_id_fkey;
alter table public.orders drop constraint if exists orders_user_id_fkey;
alter table public.servers drop constraint if exists servers_user_id_fkey;
alter table public.invoices drop constraint if exists invoices_user_id_fkey;
alter table public.tickets drop constraint if exists tickets_user_id_fkey;
alter table public.ticket_messages drop constraint if exists ticket_messages_sender_id_fkey;

alter table public.profiles alter column id type text using id::text;
alter table public.orders alter column user_id type text using user_id::text;
alter table public.servers alter column user_id type text using user_id::text;
alter table public.invoices alter column user_id type text using user_id::text;
alter table public.tickets alter column user_id type text using user_id::text;
alter table public.ticket_messages alter column sender_id type text using sender_id::text;

-- PART 2: IDR Currency & Seed Plans
alter table public.plans
  alter column price_monthly type numeric(14,2),
  alter column price_yearly type numeric(14,2),
  alter column currency set default 'IDR';

alter table public.orders
  alter column amount type numeric(14,2),
  alter column currency set default 'IDR';

alter table public.invoices
  alter column amount type numeric(14,2),
  alter column currency set default 'IDR';

insert into public.plans (
  name, slug, tagline, price_monthly, price_yearly, currency, vcpu, ram_gb, storage_gb, bandwidth_tb,
  os_options, locations, features, is_featured, badge, sort_order
) values
('Starter', 'vps-starter', 'Perfect for getting started', 99000, 948000, 'IDR', 1, 2, 40, 1,
  ARRAY['Ubuntu 24.04 LTS', 'Ubuntu 22.04 LTS', 'Debian 12', 'AlmaLinux 9'],
  ARRAY['Singapore', 'Germany (Frankfurt)', 'US East (New York)'],
  '{"ddos_protection": true, "backups": "manual", "dedicated_ip": false}'::jsonb, false, null, 1),
('Essential', 'vps-essential', 'For growing projects & APIs', 189000, 1812000, 'IDR', 2, 4, 80, 2,
  ARRAY['Ubuntu 24.04 LTS', 'Ubuntu 22.04 LTS', 'Debian 12', 'AlmaLinux 9', 'Windows Server 2022'],
  ARRAY['Singapore', 'Germany (Frankfurt)', 'US East (New York)', 'US West (Los Angeles)', 'UK (London)'],
  '{"ddos_protection": true, "backups": "weekly", "dedicated_ip": false}'::jsonb, false, null, 2),
('Pro', 'vps-pro', 'High-performance for pros & SaaS', 349000, 3348000, 'IDR', 4, 8, 160, 4,
  ARRAY['Ubuntu 24.04 LTS', 'Ubuntu 22.04 LTS', 'Debian 12', 'AlmaLinux 9', 'Windows Server 2022'],
  ARRAY['Singapore', 'Germany (Frankfurt)', 'US East (New York)', 'US West (Los Angeles)', 'UK (London)', 'Tokyo (Japan)'],
  '{"ddos_protection": true, "backups": "weekly", "custom_firewall": true, "dedicated_ip": true}'::jsonb, true, 'POPULAR', 3),
('Business', 'vps-business', 'Scale without limits', 699000, 6708000, 'IDR', 8, 16, 320, 8,
  ARRAY['Ubuntu 24.04 LTS', 'Ubuntu 22.04 LTS', 'Debian 12', 'AlmaLinux 9', 'Windows Server 2022'],
  ARRAY['Singapore', 'Germany (Frankfurt)', 'US East (New York)', 'US West (Los Angeles)', 'UK (London)', 'Tokyo (Japan)', 'Sydney (Australia)'],
  '{"ddos_protection": "advanced", "backups": "daily", "custom_firewall": true, "dedicated_ip": true}'::jsonb, false, 'BEST VALUE', 4),
('Elite', 'vps-elite', 'Maximum raw dedicated power', 1399000, 13428000, 'IDR', 16, 32, 640, 16,
  ARRAY['Ubuntu 24.04 LTS', 'Ubuntu 22.04 LTS', 'Debian 12', 'AlmaLinux 9', 'Windows Server 2022'],
  ARRAY['Singapore', 'Germany (Frankfurt)', 'US East (New York)', 'US West (Los Angeles)', 'UK (London)', 'Tokyo (Japan)', 'Sydney (Australia)', 'Amsterdam (EU)'],
  '{"ddos_protection": "advanced", "backups": "hourly", "custom_firewall": true, "dedicated_ip": 2, "sla": "99.99%"}'::jsonb, false, null, 5)
on conflict (slug) do update set
  price_monthly = excluded.price_monthly,
  price_yearly = excluded.price_yearly,
  currency = excluded.currency;

-- PART 3: Notifications + Admin Role & RLS
alter table public.profiles add column if not exists role text not null default 'user';

create table if not exists public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    text not null,
  title      text not null,
  message    text not null,
  type       text not null default 'info',
  link       text,
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_created
  on public.notifications (user_id, created_at desc);

alter table public.notifications enable row level security;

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

-- User RLS Policies
create policy "own_profile" on public.profiles
  for all using ((auth.jwt() ->> 'sub') = id) with check ((auth.jwt() ->> 'sub') = id);

create policy "own_orders" on public.orders
  for all using ((auth.jwt() ->> 'sub') = user_id) with check ((auth.jwt() ->> 'sub') = user_id);

create policy "own_servers" on public.servers
  for all using ((auth.jwt() ->> 'sub') = user_id) with check ((auth.jwt() ->> 'sub') = user_id);

create policy "own_metrics" on public.server_metrics
  for select using (exists (select 1 from public.servers s where s.id = server_id and s.user_id = (auth.jwt() ->> 'sub')));

create policy "own_metrics_insert" on public.server_metrics
  for insert with check (exists (select 1 from public.servers s where s.id = server_id and s.user_id = (auth.jwt() ->> 'sub')));

create policy "own_invoices" on public.invoices
  for all using ((auth.jwt() ->> 'sub') = user_id) with check ((auth.jwt() ->> 'sub') = user_id);

create policy "own_tickets" on public.tickets
  for all using ((auth.jwt() ->> 'sub') = user_id) with check ((auth.jwt() ->> 'sub') = user_id);

create policy "own_messages" on public.ticket_messages
  for all using (exists (select 1 from public.tickets t where t.id = ticket_id and t.user_id = (auth.jwt() ->> 'sub')))
  with check (exists (select 1 from public.tickets t where t.id = ticket_id and t.user_id = (auth.jwt() ->> 'sub')));

create policy "own_notifications" on public.notifications
  for all using ((auth.jwt() ->> 'sub') = user_id) with check ((auth.jwt() ->> 'sub') = user_id);

-- Admin RLS Policies
drop policy if exists "admin_profiles_all" on public.profiles;
create policy "admin_profiles_all" on public.profiles for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_plans_all" on public.plans;
create policy "admin_plans_all" on public.plans for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_orders_all" on public.orders;
create policy "admin_orders_all" on public.orders for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_servers_all" on public.servers;
create policy "admin_servers_all" on public.servers for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_invoices_all" on public.invoices;
create policy "admin_invoices_all" on public.invoices for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_tickets_all" on public.tickets;
create policy "admin_tickets_all" on public.tickets for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_ticket_messages_all" on public.ticket_messages;
create policy "admin_ticket_messages_all" on public.ticket_messages for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_notifications_insert" on public.notifications;
create policy "admin_notifications_insert" on public.notifications for insert with check (public.is_admin());

do $$ begin
  alter publication supabase_realtime add table public.notifications;
exception when duplicate_object then null; end $$;
