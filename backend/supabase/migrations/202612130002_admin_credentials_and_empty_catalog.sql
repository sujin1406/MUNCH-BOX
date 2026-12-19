-- Remove the illustrative catalog from the live stock page without deleting
-- products that might already be referenced by historical order items.
update public.products
set is_active = false, stock = 0, updated_at = now()
where name in (
  'Masala Crunch Sev', 'Aloo Bhujia Classic', 'Butter Cream Wafers',
  'Mint Lime Cooler', 'Dark Roasted Cocoa Bar'
);

create table if not exists public.admin_credentials (
  id smallint primary key default 1 check (id = 1),
  email_digest bytea not null check (octet_length(email_digest) = 32),
  pin_salt bytea not null check (octet_length(pin_salt) = 16),
  pin_hash bytea not null check (octet_length(pin_hash) = 32),
  updated_at timestamptz not null default now()
);

alter table public.admin_credentials enable row level security;
revoke all on public.admin_credentials from public, anon, authenticated;
grant all on public.admin_credentials to service_role;
