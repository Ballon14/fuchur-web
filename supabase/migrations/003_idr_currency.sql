-- =============================================
-- 003: Switch currency & price precision to IDR (Rupiah)
-- Run this in Supabase SQL Editor
-- =============================================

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

-- Update existing seeded plans to IDR prices
update public.plans set price_monthly = 99000,   price_yearly = 948000,   currency = 'IDR' where slug = 'vps-starter';
update public.plans set price_monthly = 189000,  price_yearly = 1812000,  currency = 'IDR' where slug = 'vps-essential';
update public.plans set price_monthly = 349000,  price_yearly = 3348000,  currency = 'IDR' where slug = 'vps-pro';
update public.plans set price_monthly = 699000,  price_yearly = 6708000,  currency = 'IDR' where slug = 'vps-business';
update public.plans set price_monthly = 1399000, price_yearly = 13428000, currency = 'IDR' where slug = 'vps-elite';
