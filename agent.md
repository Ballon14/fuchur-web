# 🚀 FuchurCloud — VPS Hosting E-Commerce Platform

> **Stack:** Next.js 15 (App Router) · Supabase · TypeScript · Tailwind CSS v4 · Framer Motion · shadcn/ui

---

## 🎯 Project Overview

Build a **premium VPS hosting e-commerce platform** (à la Hostinger / DigitalOcean) with a futuristic dark-glass design system, animated hero sections, real-time dashboards, and a full purchase & provisioning flow.

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 15 (App Router, Server Components, Server Actions) |
| **Language** | TypeScript 5 |
| **Database** | Supabase (PostgreSQL + Realtime + Auth + Storage) |
| **ORM** | Supabase JS Client v2 + generated types |
| **Styling** | Tailwind CSS v4 + CSS Variables |
| **Animations** | Framer Motion 11 |
| **UI Components** | shadcn/ui (Radix primitives) |
| **Icons** | Lucide React + Heroicons |
| **Charts** | Recharts / Tremor |
| **Payments** | Stripe (Checkout + Webhooks + Subscriptions) |
| **Email** | Resend + React Email templates |
| **Auth** | Supabase Auth (Magic Link, Google OAuth, GitHub OAuth) |
| **State** | Zustand (client) + React Server Components (server) |
| **Forms** | React Hook Form + Zod |
| **Deployment** | Vercel (Edge Functions + ISR) |
| **CDN** | Vercel Edge Network |

---

## 🎨 Design System — "Cosmic Dark Glass"

### Color Palette
```css
:root {
  --bg-base: #030712;           /* Near-black space */
  --bg-surface: #0d1117;        /* Card backgrounds */
  --bg-glass: rgba(255,255,255,0.03); /* Glassmorphism */
  --border-glass: rgba(255,255,255,0.08);
  
  --accent-primary: #6366f1;    /* Indigo — main CTA */
  --accent-secondary: #8b5cf6;  /* Violet */
  --accent-cyan: #06b6d4;       /* Cyan — highlights */
  --accent-emerald: #10b981;    /* Emerald — success/online */
  --accent-rose: #f43f5e;       /* Rose — danger/offline */
  
  --gradient-hero: linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #06b6d4 100%);
  --gradient-card: linear-gradient(145deg, rgba(99,102,241,0.1), rgba(6,182,212,0.05));
  --glow-primary: 0 0 60px rgba(99,102,241,0.4);
}
```

### Design Principles
- **Glassmorphism**: Blurred, semi-transparent cards with subtle borders
- **Neon Glow Effects**: Buttons and badges emit colored aura on hover
- **Particle Background**: Animated floating particles on hero (canvas-based)
- **Smooth Micro-interactions**: Every hover, click, and transition is animated
- **Data Visualization**: Live server metrics with animated graphs
- **Typography**: `Inter` for body, `Syne` or `Space Grotesk` for headings

---

## 📁 Project Structure

```
fuchur-web/
├── app/
│   ├── (marketing)/              # Public marketing pages
│   │   ├── page.tsx              # Landing page
│   │   ├── pricing/page.tsx      # Pricing plans
│   │   ├── features/page.tsx
│   │   └── about/page.tsx
│   ├── (auth)/                   # Auth pages (no nav)
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── verify/page.tsx
│   ├── (dashboard)/              # Protected area
│   │   ├── dashboard/page.tsx    # Overview
│   │   ├── servers/              # VPS management
│   │   │   ├── page.tsx          # List all VPS
│   │   │   └── [id]/page.tsx     # Single VPS detail
│   │   ├── billing/page.tsx      # Invoices & subscriptions
│   │   ├── support/page.tsx      # Ticket system
│   │   └── settings/page.tsx
│   ├── checkout/
│   │   ├── page.tsx              # Order summary
│   │   └── success/page.tsx
│   ├── api/
│   │   ├── stripe/
│   │   │   ├── checkout/route.ts
│   │   │   └── webhook/route.ts
│   │   ├── servers/
│   │   │   ├── route.ts          # CRUD VPS orders
│   │   │   └── [id]/
│   │   │       ├── route.ts
│   │   │       ├── restart/route.ts
│   │   │       └── metrics/route.ts
│   │   └── auth/callback/route.ts
│   ├── layout.tsx
│   ├── globals.css
│   └── providers.tsx
├── components/
│   ├── ui/                       # shadcn base components
│   ├── marketing/
│   │   ├── HeroSection.tsx       # Main animated hero
│   │   ├── PricingCards.tsx      # Pricing tier cards
│   │   ├── FeatureGrid.tsx       # Feature showcase
│   │   ├── TestimonialsSlider.tsx
│   │   ├── StatsCounter.tsx      # Animated counters
│   │   ├── TrustBadges.tsx
│   │   └── ParticleBackground.tsx
│   ├── dashboard/
│   │   ├── ServerCard.tsx        # VPS status card
│   │   ├── MetricsChart.tsx      # CPU/RAM/Bandwidth chart
│   │   ├── ActivityFeed.tsx      # Real-time logs
│   │   └── BillingWidget.tsx
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   ├── Sidebar.tsx
│   │   └── MobileMenu.tsx
│   └── checkout/
│       ├── PlanSummary.tsx
│       └── PaymentForm.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # Browser client
│   │   ├── server.ts             # Server client (cookies)
│   │   └── middleware.ts
│   ├── stripe.ts
│   ├── resend.ts
│   └── utils.ts
├── hooks/
│   ├── useServerMetrics.ts       # Realtime metrics via Supabase
│   ├── useAuth.ts
│   └── useCart.ts
├── types/
│   ├── database.types.ts         # Generated from Supabase
│   └── index.ts
├── stores/
│   └── cartStore.ts              # Zustand cart
├── emails/
│   ├── WelcomeEmail.tsx
│   ├── OrderConfirmEmail.tsx
│   └── InvoiceEmail.tsx
├── supabase/
│   ├── migrations/
│   │   ├── 001_init_schema.sql
│   │   ├── 002_pricing_plans.sql
│   │   ├── 003_orders.sql
│   │   ├── 004_servers.sql
│   │   └── 005_rls_policies.sql
│   └── seed.sql
├── middleware.ts                  # Auth protection
├── next.config.ts
├── tailwind.config.ts
└── package.json
```

---

## 🗃️ Database Schema (Supabase / PostgreSQL)

### Tables

```sql
-- =============================================
-- 001: AUTH EXTENSION (extends auth.users)
-- =============================================
create table public.profiles (
  id          uuid references auth.users(id) on delete cascade primary key,
  full_name   text,
  avatar_url  text,
  phone       text,
  company     text,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- =============================================
-- 002: PRICING PLANS
-- =============================================
create table public.plans (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,           -- e.g. "Starter", "Pro", "Business"
  slug             text unique not null,    -- e.g. "vps-starter"
  tagline          text,
  price_monthly    numeric(10,2) not null,
  price_yearly     numeric(10,2),
  currency         text default 'USD',
  
  -- Specs
  vcpu             int not null,
  ram_gb           int not null,
  storage_gb       int not null,
  bandwidth_tb     numeric(5,1),
  
  -- Features
  os_options       text[],                 -- ['Ubuntu 22.04', 'Debian 12', 'CentOS 9']
  locations        text[],                 -- ['Singapore', 'Germany', 'US-East']
  features         jsonb,                  -- { "ddos_protection": true, "backups": "weekly" }
  
  -- Stripe
  stripe_price_id_monthly  text,
  stripe_price_id_yearly   text,
  stripe_product_id        text,
  
  -- Meta
  is_featured      boolean default false,
  is_active        boolean default true,
  badge            text,                   -- e.g. "POPULAR", "BEST VALUE"
  sort_order       int default 0,
  created_at       timestamptz default now()
);

-- =============================================
-- 003: ORDERS
-- =============================================
create type order_status as enum (
  'pending', 'processing', 'active', 'suspended', 'cancelled', 'refunded'
);
create type billing_cycle as enum ('monthly', 'yearly');

create table public.orders (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid references auth.users(id) on delete set null,
  plan_id            uuid references public.plans(id),
  
  status             order_status default 'pending',
  billing_cycle      billing_cycle default 'monthly',
  
  -- Pricing snapshot at time of order
  amount             numeric(10,2) not null,
  currency           text default 'USD',
  
  -- Stripe
  stripe_session_id  text unique,
  stripe_subscription_id text,
  stripe_customer_id text,
  
  -- Dates
  current_period_start timestamptz,
  current_period_end   timestamptz,
  trial_end            timestamptz,
  
  -- Config chosen at checkout
  os_choice          text,
  location_choice    text,
  hostname           text,
  
  created_at         timestamptz default now(),
  updated_at         timestamptz default now()
);

-- =============================================
-- 004: SERVERS (VPS Instances)
-- =============================================
create type server_status as enum (
  'provisioning', 'running', 'stopped', 'rebooting',
  'suspended', 'terminated', 'error'
);

create table public.servers (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid references public.orders(id) on delete cascade,
  user_id      uuid references auth.users(id) on delete cascade,
  
  hostname     text not null,
  ip_address   inet,
  ipv6_address inet,
  
  status       server_status default 'provisioning',
  os           text,
  location     text,
  datacenter   text,
  
  -- Specs (denormalized for quick access)
  vcpu         int,
  ram_gb       int,
  storage_gb   int,
  
  -- Credentials (encrypted at rest via Vault)
  root_password_encrypted text,
  
  -- Timestamps
  provisioned_at timestamptz,
  created_at     timestamptz default now(),
  updated_at     timestamptz default now()
);

-- =============================================
-- 005: SERVER METRICS (time-series)
-- =============================================
create table public.server_metrics (
  id         bigint generated always as identity primary key,
  server_id  uuid references public.servers(id) on delete cascade,
  recorded_at timestamptz default now(),
  
  cpu_percent    numeric(5,2),
  ram_percent    numeric(5,2),
  disk_percent   numeric(5,2),
  bandwidth_in   bigint,   -- bytes
  bandwidth_out  bigint    -- bytes
);
-- Enable hypertable if using TimescaleDB, otherwise partition by month

-- =============================================
-- 006: INVOICES
-- =============================================
create table public.invoices (
  id              uuid primary key default gen_random_uuid(),
  order_id        uuid references public.orders(id),
  user_id         uuid references auth.users(id),
  
  invoice_number  text unique not null,
  amount          numeric(10,2),
  currency        text default 'USD',
  status          text default 'paid', -- paid | unpaid | void
  
  stripe_invoice_id text,
  pdf_url           text,
  
  issued_at       timestamptz default now(),
  due_at          timestamptz,
  paid_at         timestamptz
);

-- =============================================
-- 007: SUPPORT TICKETS
-- =============================================
create type ticket_priority as enum ('low', 'medium', 'high', 'critical');
create type ticket_status as enum ('open', 'in_progress', 'waiting', 'resolved', 'closed');

create table public.tickets (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id),
  server_id   uuid references public.servers(id),
  
  title       text not null,
  priority    ticket_priority default 'medium',
  status      ticket_status default 'open',
  category    text,  -- 'billing' | 'technical' | 'sales' | 'general'
  
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

create table public.ticket_messages (
  id         uuid primary key default gen_random_uuid(),
  ticket_id  uuid references public.tickets(id) on delete cascade,
  sender_id  uuid references auth.users(id),
  is_staff   boolean default false,
  content    text not null,
  attachments text[],
  created_at timestamptz default now()
);

-- =============================================
-- 008: ROW LEVEL SECURITY
-- =============================================
alter table public.profiles        enable row level security;
alter table public.orders          enable row level security;
alter table public.servers         enable row level security;
alter table public.server_metrics  enable row level security;
alter table public.invoices        enable row level security;
alter table public.tickets         enable row level security;
alter table public.ticket_messages enable row level security;

-- Users can only see their own data
create policy "own_profile"   on public.profiles   for all using (auth.uid() = id);
create policy "own_orders"    on public.orders     for all using (auth.uid() = user_id);
create policy "own_servers"   on public.servers    for all using (auth.uid() = user_id);
create policy "own_metrics"   on public.server_metrics for select using (
  exists (select 1 from public.servers s where s.id = server_id and s.user_id = auth.uid())
);
create policy "own_invoices"  on public.invoices   for all using (auth.uid() = user_id);
create policy "own_tickets"   on public.tickets    for all using (auth.uid() = user_id);
create policy "own_messages"  on public.ticket_messages for all using (
  exists (select 1 from public.tickets t where t.id = ticket_id and t.user_id = auth.uid())
);

-- Plans are public
alter table public.plans enable row level security;
create policy "plans_public" on public.plans for select using (is_active = true);
```

---

## 📦 Seed Data — VPS Plans

```sql
insert into public.plans (name, slug, tagline, price_monthly, price_yearly, vcpu, ram_gb, storage_gb, bandwidth_tb, os_options, locations, is_featured, badge, sort_order) values
('Starter',  'vps-starter',  'Perfect for getting started',    6.99,  69.99,  1,  2,   40,  1,   ARRAY['Ubuntu 22.04','Debian 12','AlmaLinux 9'], ARRAY['Singapore','Germany','US-East'], false, null,       1),
('Essential','vps-essential','For growing projects',           12.99, 129.99, 2,  4,   80,  2,   ARRAY['Ubuntu 22.04','Debian 12','AlmaLinux 9','Windows Server 2022'], ARRAY['Singapore','Germany','US-East','US-West','UK'], false, null, 2),
('Pro',      'vps-pro',      'High-performance for pros',      24.99, 249.99, 4,  8,  160,  4,   ARRAY['Ubuntu 22.04','Debian 12','AlmaLinux 9','Windows Server 2022'], ARRAY['Singapore','Germany','US-East','US-West','UK','Tokyo'], true,  'POPULAR', 3),
('Business', 'vps-business', 'Scale without limits',           49.99, 499.99, 8, 16,  320,  8,   ARRAY['Ubuntu 22.04','Debian 12','AlmaLinux 9','Windows Server 2022'], ARRAY['Singapore','Germany','US-East','US-West','UK','Tokyo','Sydney'], false, 'BEST VALUE', 4),
('Elite',    'vps-elite',    'Maximum raw power',              99.99, 999.99,16, 32,  640, 16,   ARRAY['Ubuntu 22.04','Debian 12','AlmaLinux 9','Windows Server 2022'], ARRAY['All Locations'], false, null, 5);
```

---

## 🖥️ Pages & Components Specification

### 1. Landing Page (`/`)

**Hero Section** — Full-screen animated section
- Animated gradient mesh background + floating particles
- Headline: *"The Fastest VPS on the Planet"* with gradient text
- Sub-headline with animated typewriter cycling through use-cases
- Two CTAs: `Get Started Free` (primary glow button) + `See Pricing` (ghost)
- Floating 3D server card mockup with live "metrics" animation
- Trust bar: "99.99% Uptime · 24/7 Support · 170+ Locations"

**Stats Counter Section**
- Animated counters: `50,000+ Servers Deployed` · `170 Datacenters` · `99.99% Uptime` · `< 1ms Latency`

**Pricing Cards Section** — Fetched from Supabase `plans` table
- Toggle switch: Monthly / Yearly (yearly = -20% badge)
- Each card: animated border glow on hover
- Featured "Popular" card has permanent glow + scale(1.05)
- Comparison checkmarks for included features

**Feature Showcase**
- Grid of 6 feature cards with animated icons
  - ⚡ NVMe SSD Storage
  - 🛡️ DDoS Protection
  - 🌍 170 Global Locations
  - 🔄 1-Click OS Reinstall
  - 📊 Real-Time Monitoring
  - 💾 Automated Backups

**Datacenter Globe** (optional, Three.js or Lottie)

**Testimonials Slider** — Auto-scrolling

**CTA Banner** — Gradient bg, "Start Your 7-Day Free Trial"

**Footer** — Dark, links organized by category

---

### 2. Pricing Page (`/pricing`)

- Full comparison table (desktop) + stacked cards (mobile)
- FAQ accordion section
- Enterprise CTA card

---

### 3. Auth Pages (`/login`, `/register`)

- Centered card on dark animated background
- Google + GitHub OAuth buttons with brand icons
- Magic Link email option
- Smooth tab transitions between Login/Register

---

### 4. Dashboard (`/dashboard`)

**Layout:** Collapsible sidebar + top header with user menu

**Overview Page:**
- 3 stat cards: Active Servers · Monthly Spend · Support Tickets
- Recent activity feed (Supabase Realtime subscription)
- Quick actions: Deploy New VPS, View Invoices

**Servers List (`/dashboard/servers`):**
- Grid of `ServerCard` components
- Each card shows: hostname, IP, OS badge, status dot (animated), CPU/RAM mini-bars
- Status colors: Running=emerald, Stopped=gray, Error=rose, Provisioning=amber
- Actions: Restart · Console · Details

**Server Detail (`/dashboard/servers/[id]`):**
- Tabbed layout: Overview · Metrics · Console · Settings
- **Metrics tab:** Live CPU/RAM/Bandwidth charts via Supabase Realtime
- **Overview:** IP address, location map pin, OS, uptime
- **Settings:** Hostname rename, OS reinstall, snapshot

**Billing (`/dashboard/billing`):**
- Active subscription card with next billing date
- Invoice table with PDF download links
- Upgrade/downgrade plan buttons

---

## 🔄 Core User Flows

```
1. DISCOVERY FLOW
   Landing Page → Pricing Section → Click Plan → Checkout

2. PURCHASE FLOW
   Checkout Page
   ├── Select: Billing Cycle (Monthly/Yearly)
   ├── Select: OS
   ├── Select: Location
   ├── Enter: Hostname
   └── Pay via Stripe Checkout
       ↓
   Stripe Webhook → Update order status → Trigger provisioning
       ↓
   Resend Email (Order Confirmation)
       ↓
   Redirect → /checkout/success → /dashboard/servers

3. AUTHENTICATION FLOW
   Register → Email Verify → Profile Setup → Dashboard

4. SERVER MANAGEMENT FLOW
   Dashboard → Select Server → View Metrics (Realtime) → Actions
```

---

## ⚡ Key Implementation Details

### Supabase Realtime — Live Metrics
```typescript
// hooks/useServerMetrics.ts
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { ServerMetric } from '@/types'

export function useServerMetrics(serverId: string) {
  const [metrics, setMetrics] = useState<ServerMetric[]>([])
  const supabase = createClient()

  useEffect(() => {
    // Fetch initial data
    supabase
      .from('server_metrics')
      .select('*')
      .eq('server_id', serverId)
      .order('recorded_at', { ascending: false })
      .limit(60)
      .then(({ data }) => setMetrics(data?.reverse() ?? []))

    // Subscribe to new metrics
    const channel = supabase
      .channel(`metrics:${serverId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'server_metrics',
        filter: `server_id=eq.${serverId}`
      }, (payload) => {
        setMetrics(prev => [...prev.slice(-59), payload.new as ServerMetric])
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [serverId])

  return metrics
}
```

### Stripe Webhook Handler
```typescript
// app/api/stripe/webhook/route.ts
import Stripe from 'stripe'
import { createAdminClient } from '@/lib/supabase/server'

export async function POST(req: Request) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
  
  const event = stripe.webhooks.constructEvent(
    body, sig, process.env.STRIPE_WEBHOOK_SECRET!
  )

  const supabase = createAdminClient()

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      await supabase.from('orders').update({
        status: 'processing',
        stripe_session_id: session.id,
        stripe_customer_id: session.customer as string,
        stripe_subscription_id: session.subscription as string,
      }).eq('stripe_session_id', session.id)
      
      // Trigger server provisioning job
      // (call your VPS provider API or queue a job)
      break
    }
    case 'invoice.payment_succeeded': {
      const invoice = event.data.object as Stripe.Invoice
      await supabase.from('invoices').insert({
        stripe_invoice_id: invoice.id,
        amount: invoice.amount_paid / 100,
        status: 'paid',
        paid_at: new Date(invoice.status_transitions.paid_at! * 1000).toISOString(),
        // ... map other fields
      })
      break
    }
    case 'customer.subscription.deleted': {
      // Suspend server
      await supabase.from('orders').update({ status: 'suspended' })
        .eq('stripe_subscription_id', event.data.object.id)
      break
    }
  }

  return Response.json({ received: true })
}
```

### Auth Middleware
```typescript
// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

const PROTECTED = ['/dashboard', '/checkout']
const AUTH_PAGES = ['/login', '/register']

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { /* ... */ } }
  )

  const { data: { session } } = await supabase.auth.getSession()
  const { pathname } = req.nextUrl

  if (!session && PROTECTED.some(p => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL('/login', req.url))
  }
  if (session && AUTH_PAGES.includes(pathname)) {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  return res
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/stripe/webhook).*)']
}
```

### Animated Pricing Card Component
```tsx
// components/marketing/PricingCards.tsx
'use client'
import { motion } from 'framer-motion'
import { useState } from 'react'
import type { Plan } from '@/types'

export function PricingCards({ plans }: { plans: Plan[] }) {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly')

  return (
    <section className="py-24 px-4">
      {/* Billing Toggle */}
      <div className="flex items-center justify-center gap-4 mb-16">
        <span className={billing === 'monthly' ? 'text-white' : 'text-zinc-500'}>Monthly</span>
        <button
          onClick={() => setBilling(b => b === 'monthly' ? 'yearly' : 'monthly')}
          className="relative w-14 h-7 rounded-full bg-indigo-600 transition-colors"
        >
          <span className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full transition-transform
            ${billing === 'yearly' ? 'translate-x-7' : ''}`}
          />
        </button>
        <span className={billing === 'yearly' ? 'text-white' : 'text-zinc-500'}>
          Yearly <span className="text-emerald-400 text-xs font-bold ml-1">-20%</span>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 max-w-7xl mx-auto">
        {plans.map((plan, i) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ scale: plan.is_featured ? 1.05 : 1.03 }}
            className={`relative rounded-2xl p-6 border transition-all duration-300
              ${plan.is_featured
                ? 'bg-gradient-to-b from-indigo-900/40 to-violet-900/20 border-indigo-500/50 shadow-[0_0_60px_rgba(99,102,241,0.3)]'
                : 'bg-white/[0.03] border-white/[0.08] hover:border-indigo-500/30 hover:shadow-[0_0_30px_rgba(99,102,241,0.15)]'
              }`}
          >
            {plan.badge && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                  {plan.badge}
                </span>
              </div>
            )}
            {/* ... card content */}
          </motion.div>
        ))}
      </div>
    </section>
  )
}
```

---

## 🌐 Environment Variables

```env
# .env.local

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Stripe
STRIPE_SECRET_KEY=sk_live_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Resend (email)
RESEND_API_KEY=re_...
EMAIL_FROM=noreply@fuchurcloud.com

# App
NEXT_PUBLIC_APP_URL=https://fuchurcloud.com
NEXT_PUBLIC_APP_NAME=FuchurCloud
```

---

## 🚀 Setup Commands

```bash
# 1. Create Next.js project
npx create-next-app@latest fuchur-web \
  --typescript --tailwind --eslint --app --src-dir=false \
  --import-alias "@/*"

cd fuchur-web

# 2. Install dependencies
npm install \
  @supabase/supabase-js @supabase/ssr \
  @supabase/auth-helpers-nextjs \
  stripe @stripe/stripe-js \
  framer-motion \
  lucide-react \
  react-hook-form @hookform/resolvers zod \
  zustand \
  recharts \
  resend @react-email/components \
  clsx tailwind-merge \
  @radix-ui/react-* \
  next-themes

# 3. Install shadcn/ui
npx shadcn@latest init
npx shadcn@latest add button card badge dialog sheet tabs \
  dropdown-menu avatar progress separator tooltip \
  form input label select switch textarea

# 4. Setup Supabase
npx supabase init
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF

# 5. Run migrations
npx supabase db push

# 6. Generate TypeScript types
npx supabase gen types typescript --linked > types/database.types.ts

# 7. Run dev server
npm run dev
```

---

## 📋 Development Checklist

### Phase 1 — Foundation
- [ ] Project scaffolding (Next.js 15 + TypeScript + Tailwind)
- [ ] Supabase project created + environment variables configured
- [ ] Database migrations applied
- [ ] Row Level Security policies configured
- [ ] Supabase Auth configured (Google OAuth, GitHub OAuth, Magic Link)
- [ ] Auth middleware (`middleware.ts`)
- [ ] Layout components (Navbar, Footer, Sidebar)
- [ ] Design system (CSS variables, Tailwind config, fonts)

### Phase 2 — Marketing Pages
- [ ] Landing page — Hero section with particle background
- [ ] Landing page — Stats counters (animated)
- [ ] Landing page — Pricing cards (live from Supabase)
- [ ] Landing page — Feature grid
- [ ] Landing page — Testimonials slider
- [ ] Landing page — CTA banner + Footer
- [ ] Pricing page (full comparison table)
- [ ] Login/Register pages

### Phase 3 — Checkout Flow
- [ ] Stripe products/prices created in dashboard
- [ ] Checkout page (plan summary + config selection)
- [ ] Stripe Checkout session creation API route
- [ ] Stripe webhook handler
- [ ] Order creation on payment success
- [ ] Success page with confetti animation
- [ ] Order confirmation email (Resend)

### Phase 4 — Dashboard
- [ ] Dashboard layout (sidebar + header)
- [ ] Overview page (stats + activity feed)
- [ ] Servers list page
- [ ] Server detail page (tabs: Overview, Metrics, Settings)
- [ ] Live metrics charts (Supabase Realtime)
- [ ] Server actions (restart, reinstall OS)
- [ ] Billing page (invoices table, subscription info)
- [ ] Support tickets page

### Phase 5 — Polish & Performance
- [ ] Framer Motion page transitions
- [ ] Loading skeletons for all data-fetching components
- [ ] Error boundaries
- [ ] Mobile responsive (all breakpoints tested)
- [ ] Dark/light mode toggle
- [ ] SEO: metadata, sitemap, robots.txt, OpenGraph
- [ ] Performance: ISR for pricing page, image optimization
- [ ] Security: CSP headers, rate limiting on API routes
- [ ] Deployment to Vercel

---

## 🎨 Animation Recipes

### Glowing Button
```tsx
<motion.button
  whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(99,102,241,0.6)' }}
  whileTap={{ scale: 0.98 }}
  className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold
             px-8 py-4 rounded-xl shadow-[0_0_20px_rgba(99,102,241,0.4)]
             hover:shadow-[0_0_40px_rgba(99,102,241,0.6)] transition-shadow"
>
  Deploy Your VPS
</motion.button>
```

### Staggered Grid Reveal
```tsx
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } }
}
const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
}

<motion.div variants={container} initial="hidden" whileInView="show" viewport={{ once: true }}>
  {items.map(i => <motion.div key={i.id} variants={item}>...</motion.div>)}
</motion.div>
```

### Live Status Pulse
```tsx
<span className="relative flex h-3 w-3">
  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
</span>
```

---

## 🔐 Security Checklist

- [ ] All Supabase tables have RLS enabled
- [ ] Service Role Key never exposed to client
- [ ] Stripe webhook signature verified
- [ ] Input sanitization with Zod on all API routes
- [ ] CORS configured properly in `next.config.ts`
- [ ] Rate limiting on auth endpoints (Supabase built-in + custom)
- [ ] Environment variables validated with `@t3-oss/env-nextjs`
- [ ] SQL injection impossible (parameterized queries via Supabase client)

---

## 📊 SEO & Performance

```typescript
// app/(marketing)/page.tsx
export const metadata = {
  title: 'FuchurCloud — High-Performance VPS Hosting',
  description: 'Deploy lightning-fast VPS servers in 170+ locations. NVMe SSD, 99.99% uptime, DDoS protection. From $6.99/mo.',
  openGraph: {
    title: 'FuchurCloud — High-Performance VPS Hosting',
    description: 'Deploy lightning-fast VPS servers in 170+ locations.',
    images: ['/og-image.png'],
    type: 'website',
  },
  twitter: { card: 'summary_large_image' }
}

// Pricing page uses ISR — revalidates every 60 seconds
export const revalidate = 60
```

---

*Agent selesai. Jalankan langkah per langkah mengikuti Development Checklist di atas. Mulai dari Phase 1.*
