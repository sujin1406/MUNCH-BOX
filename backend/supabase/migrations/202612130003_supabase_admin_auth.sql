-- Authorize exactly the Auth users explicitly provisioned as MUNCHBOX admins.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  is_active boolean not null default true
);

alter table public.admin_users enable row level security;
revoke all on public.admin_users from public, anon, authenticated;
grant all on public.admin_users to service_role;

-- Retire the temporary custom email/PIN credential store.
drop table if exists public.admin_credentials;
