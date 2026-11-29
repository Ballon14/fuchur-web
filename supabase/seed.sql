-- Seed VPS Hosting Plans (Currency: IDR)
insert into public.plans (
  name, slug, tagline, price_monthly, price_yearly, currency, vcpu, ram_gb, storage_gb, bandwidth_tb,
  os_options, locations, features, is_featured, badge, sort_order
) values
(
  'Starter', 'vps-starter', 'Perfect for getting started',
  99000, 948000, 'IDR', 1, 2, 40, 1,
  ARRAY['Ubuntu 24.04 LTS', 'Ubuntu 22.04 LTS', 'Debian 12', 'AlmaLinux 9'],
  ARRAY['Singapore', 'Germany (Frankfurt)', 'US East (New York)'],
  '{"ddos_protection": true, "backups": "manual", "dedicated_ip": false}'::jsonb,
  false, null, 1
),
(
  'Essential', 'vps-essential', 'For growing projects & APIs',
  189000, 1812000, 'IDR', 2, 4, 80, 2,
  ARRAY['Ubuntu 24.04 LTS', 'Ubuntu 22.04 LTS', 'Debian 12', 'AlmaLinux 9', 'Windows Server 2022'],
  ARRAY['Singapore', 'Germany (Frankfurt)', 'US East (New York)', 'US West (Los Angeles)', 'UK (London)'],
  '{"ddos_protection": true, "backups": "weekly", "dedicated_ip": false}'::jsonb,
  false, null, 2
),
(
  'Pro', 'vps-pro', 'High-performance for pros & SaaS',
  349000, 3348000, 'IDR', 4, 8, 160, 4,
  ARRAY['Ubuntu 24.04 LTS', 'Ubuntu 22.04 LTS', 'Debian 12', 'AlmaLinux 9', 'Windows Server 2022'],
  ARRAY['Singapore', 'Germany (Frankfurt)', 'US East (New York)', 'US West (Los Angeles)', 'UK (London)', 'Tokyo (Japan)'],
  '{"ddos_protection": true, "backups": "weekly", "custom_firewall": true, "dedicated_ip": true}'::jsonb,
  true, 'POPULAR', 3
),
(
  'Business', 'vps-business', 'Scale without limits',
  699000, 6708000, 'IDR', 8, 16, 320, 8,
  ARRAY['Ubuntu 24.04 LTS', 'Ubuntu 22.04 LTS', 'Debian 12', 'AlmaLinux 9', 'Windows Server 2022'],
  ARRAY['Singapore', 'Germany (Frankfurt)', 'US East (New York)', 'US West (Los Angeles)', 'UK (London)', 'Tokyo (Japan)', 'Sydney (Australia)'],
  '{"ddos_protection": "advanced", "backups": "daily", "custom_firewall": true, "dedicated_ip": true}'::jsonb,
  false, 'BEST VALUE', 4
),
(
  'Elite', 'vps-elite', 'Maximum raw dedicated power',
  1399000, 13428000, 'IDR', 16, 32, 640, 16,
  ARRAY['Ubuntu 24.04 LTS', 'Ubuntu 22.04 LTS', 'Debian 12', 'AlmaLinux 9', 'Windows Server 2022'],
  ARRAY['Singapore', 'Germany (Frankfurt)', 'US East (New York)', 'US West (Los Angeles)', 'UK (London)', 'Tokyo (Japan)', 'Sydney (Australia)', 'Amsterdam (EU)'],
  '{"ddos_protection": "advanced", "backups": "hourly", "custom_firewall": true, "dedicated_ip": 2, "sla": "99.99%"}'::jsonb,
  false, null, 5
)
on conflict (slug) do update set
  name = excluded.name,
  tagline = excluded.tagline,
  price_monthly = excluded.price_monthly,
  price_yearly = excluded.price_yearly,
  currency = excluded.currency,
  vcpu = excluded.vcpu,
  ram_gb = excluded.ram_gb,
  storage_gb = excluded.storage_gb,
  bandwidth_tb = excluded.bandwidth_tb,
  os_options = excluded.os_options,
  locations = excluded.locations,
  features = excluded.features,
  is_featured = excluded.is_featured,
  badge = excluded.badge,
  sort_order = excluded.sort_order;
