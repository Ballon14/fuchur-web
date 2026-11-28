-- =============================================
-- FuchurCloud — Supabase Database Schema
-- =============================================

create extension if not exists "pgcrypto";

-- =============================================
-- 001: PROFILES (extends auth.users)
-- =============================================
create table if not exists public.profiles (
  id          uuid references auth.users(id) on delete cascade primary key,
  full_name   text,
  avatar_url  text,
  phone       text,
  company     text,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- Automatically create profile on new user registration
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =============================================
-- 002: PRICING PLANS
-- =============================================
create table if not exists public.plans (
  id                       uuid primary key default gen_random_uuid(),
  name                     text not null,
  slug                     text unique not null,
  tagline                  text,
  price_monthly            numeric(10,2) not null,
  price_yearly             numeric(10,2),
  currency                 text default 'USD',
  vcpu                     int not null,
  ram_gb                   int not null,
  storage_gb               int not null,
  bandwidth_tb             numeric(5,1),
  os_options               text[],
  locations                text[],
  features                 jsonb,
  stripe_price_id_monthly  text,
  stripe_price_id_yearly   text,
  stripe_product_id        text,
  is_featured              boolean default false,
  is_active                boolean default true,
  badge                    text,
  sort_order               int default 0,
  created_at               timestamptz default now()
);

-- =============================================
-- 003: ENUMS & ORDERS
-- =============================================
do $$ begin
  create type order_status as enum ('pending', 'processing', 'active', 'suspended', 'cancelled', 'refunded');
exception when duplicate_object then null; end $$;

do $$ begin
  create type billing_cycle as enum ('monthly', 'yearly');
exception when duplicate_object then null; end $$;

create table if not exists public.orders (
  id                     uuid primary key default gen_random_uuid(),
  user_id                uuid references auth.users(id) on delete set null,
  plan_id                uuid references public.plans(id),
  status                 order_status default 'pending',
  billing_cycle          billing_cycle default 'monthly',
  amount                 numeric(10,2) not null,
  currency               text default 'USD',
  stripe_session_id      text unique,
  stripe_subscription_id text,
  stripe_customer_id     text,
  current_period_start   timestamptz,
  current_period_end     timestamptz,
  trial_end              timestamptz,
  os_choice              text,
  location_choice        text,
  hostname               text,
  created_at             timestamptz default now(),
  updated_at             timestamptz default now()
);

-- =============================================
-- 004: SERVERS (VPS Instances)
-- =============================================
do $$ begin
  create type server_status as enum ('provisioning', 'running', 'stopped', 'rebooting', 'suspended', 'terminated', 'error');
exception when duplicate_object then null; end $$;

create table if not exists public.servers (
  id                      uuid primary key default gen_random_uuid(),
  order_id                uuid references public.orders(id) on delete cascade,
  user_id                 uuid references auth.users(id) on delete cascade,
  hostname                text not null,
  ip_address              inet,
  ipv6_address            inet,
  status                  server_status default 'provisioning',
  os                      text,
  location                text,
  datacenter              text,
  vcpu                    int,
  ram_gb                  int,
  storage_gb              int,
  root_password_encrypted text,
  provisioned_at          timestamptz,
  created_at              timestamptz default now(),
  updated_at              timestamptz default now()
);

-- =============================================
-- 005: SERVER METRICS
-- =============================================
create table if not exists public.server_metrics (
  id            bigint generated always as identity primary key,
  server_id     uuid references public.servers(id) on delete cascade,
  recorded_at   timestamptz default now(),
  cpu_percent   numeric(5,2),
  ram_percent   numeric(5,2),
  disk_percent  numeric(5,2),
  bandwidth_in  bigint,
  bandwidth_out bigint
);

create index if not exists idx_server_metrics_server_recorded
  on public.server_metrics (server_id, recorded_at desc);

-- =============================================
-- 006: INVOICES
-- =============================================
create table if not exists public.invoices (
  id                uuid primary key default gen_random_uuid(),
  order_id          uuid references public.orders(id),
  user_id           uuid references auth.users(id),
  invoice_number    text unique not null,
  amount            numeric(10,2),
  currency          text default 'USD',
  status            text default 'paid',
  stripe_invoice_id text,
  pdf_url           text,
  issued_at         timestamptz default now(),
  due_at            timestamptz,
  paid_at           timestamptz
);

-- =============================================
-- 007: SUPPORT TICKETS
-- =============================================
do $$ begin
  create type ticket_priority as enum ('low', 'medium', 'high', 'critical');
exception when duplicate_object then null; end $$;

do $$ begin
  create type ticket_status as enum ('open', 'in_progress', 'waiting', 'resolved', 'closed');
exception when duplicate_object then null; end $$;

create table if not exists public.tickets (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id),
  server_id   uuid references public.servers(id),
  title       text not null,
  priority    ticket_priority default 'medium',
  status      ticket_status default 'open',
  category    text,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

create table if not exists public.ticket_messages (
  id          uuid primary key default gen_random_uuid(),
  ticket_id   uuid references public.tickets(id) on delete cascade,
  sender_id   uuid references auth.users(id),
  is_staff    boolean default false,
  content     text not null,
  attachments text[],
  created_at  timestamptz default now()
);

-- =============================================
-- 008: ROW LEVEL SECURITY
-- =============================================
alter table public.profiles        enable row level security;
alter table public.plans           enable row level security;
alter table public.orders          enable row level security;
alter table public.servers         enable row level security;
alter table public.server_metrics  enable row level security;
alter table public.invoices        enable row level security;
alter table public.tickets         enable row level security;
alter table public.ticket_messages enable row level security;

create policy "own_profile"  on public.profiles  for all using (auth.uid() = id);
create policy "plans_public" on public.plans     for select using (is_active = true);
create policy "own_orders"   on public.orders    for all using (auth.uid() = user_id);
create policy "own_servers"  on public.servers   for all using (auth.uid() = user_id);
create policy "own_metrics"  on public.server_metrics for select using (
  exists (select 1 from public.servers s where s.id = server_id and s.user_id = auth.uid())
);
create policy "own_metrics_insert" on public.server_metrics for insert with check (
  exists (select 1 from public.servers s where s.id = server_id and s.user_id = auth.uid())
);
create policy "own_invoices" on public.invoices  for all using (auth.uid() = user_id);
create policy "own_tickets"  on public.tickets   for all using (auth.uid() = user_id);
create policy "own_messages" on public.ticket_messages for all using (
  exists (select 1 from public.tickets t where t.id = ticket_id and t.user_id = auth.uid())
);

-- Enable Realtime on servers and server_metrics
alter publication supabase_realtime add table public.servers;
alter publication supabase_realtime add table public.server_metrics;
