-- MUNCHBOX database schema. Apply this migration to the Supabase SQL editor.
-- Product prices and order totals are stored as whole rupees, matching the app.

create extension if not exists pgcrypto;

create sequence if not exists public.order_display_number_seq;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (length(trim(name)) between 1 and 120),
  category text not null check (category in ('Namkeen', 'Biscuits', 'Juice', 'Chocolates')),
  price_rupees integer not null check (price_rupees >= 0),
  stock integer not null default 0 check (stock >= 0),
  image_url text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customer_profiles (
  id uuid primary key,
  customer_name text not null default '' check (length(customer_name) <= 120),
  campus text not null default '' check (length(campus) <= 80),
  floor text not null default '' check (length(floor) <= 40),
  block text not null default '' check (length(block) <= 40),
  room_number text not null default '' check (length(room_number) <= 40),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  display_id text not null unique default ('MB-' || lpad(nextval('public.order_display_number_seq')::text, 8, '0')),
  customer_id uuid not null references public.customer_profiles(id),
  status text not null default 'Yet to be delivered'
    check (status in ('Order Confirmed', 'Yet to be delivered', 'Delivered')),
  total_rupees integer not null default 0 check (total_rupees >= 0),
  payment text not null default '' check (length(payment) <= 80),
  customer_name text not null default '' check (length(customer_name) <= 120),
  campus text not null default '' check (length(campus) <= 80),
  floor text not null default '' check (length(floor) <= 40),
  block text not null default '' check (length(block) <= 40),
  room_number text not null default '' check (length(room_number) <= 40),
  delivery_area text not null default 'Noyyal' check (delivery_area in ('Noyyal', 'Annex')),
  created_at timestamptz not null default now(),
  delivered_at timestamptz
);

create index if not exists orders_customer_created_idx
  on public.orders (customer_id, created_at desc);
create index if not exists orders_status_created_idx
  on public.orders (status, created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null check (length(product_name) between 1 and 120),
  quantity integer not null check (quantity between 1 and 99),
  unit_price_rupees integer not null check (unit_price_rupees >= 0),
  subtotal_rupees integer generated always as (quantity * unit_price_rupees) stored
);

create index if not exists order_items_order_idx on public.order_items (order_id);

create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  orders_available boolean not null default true,
  delivery_available boolean not null default true,
  orders_restart_time text not null default '10:30 PM',
  delivery_restart_time text not null default '10:30 PM',
  pickup_room_number text not null default '',
  delivery_area text not null default 'Noyyal' check (delivery_area in ('Noyyal', 'Annex')),
  delivery_eta text not null default '8 min',
  delivery_note text not null default 'Common Room drop or door knock.',
  updated_at timestamptz not null default now()
);

insert into public.products (name, category, price_rupees, stock, sort_order)
values
  ('Masala Crunch Sev', 'Namkeen', 20, 6, 10),
  ('Aloo Bhujia Classic', 'Namkeen', 25, 4, 20),
  ('Butter Cream Wafers', 'Biscuits', 30, 3, 30),
  ('Mint Lime Cooler', 'Juice', 35, 2, 40),
  ('Dark Roasted Cocoa Bar', 'Chocolates', 45, 0, 50)
on conflict (name) do nothing;

insert into public.store_settings (id) values (1) on conflict (id) do nothing;

-- Browser clients may read only the public catalog and opening status.
-- All customer, order, and write operations go through the Node server.
alter table public.products enable row level security;
alter table public.customer_profiles enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.store_settings enable row level security;

drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
  on public.products for select to anon, authenticated using (is_active);

drop policy if exists "Public can read store settings" on public.store_settings;
create policy "Public can read store settings"
  on public.store_settings for select to anon, authenticated using (true);

revoke all on public.products, public.customer_profiles, public.orders,
  public.order_items, public.store_settings from anon, authenticated;
grant select on public.products, public.store_settings to anon, authenticated;
grant all on public.products, public.customer_profiles, public.orders,
  public.order_items, public.store_settings to service_role;
grant usage, select on sequence public.order_display_number_seq to service_role;

create or replace function public.place_order(
  p_customer_id uuid,
  p_customer_name text,
  p_campus text,
  p_floor text,
  p_block text,
  p_room_number text,
  p_delivery_area text,
  p_payment text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_item record;
  v_product public.products%rowtype;
  v_order public.orders%rowtype;
  v_total integer := 0;
  v_lines jsonb := '[]'::jsonb;
  v_count integer := 0;
begin
  if p_customer_id is null then raise exception 'Customer session is missing'; end if;
  if exists (select 1 from public.store_settings where id = 1 and not orders_available) then
    raise exception 'Orders are currently closed';
  end if;
  if length(trim(coalesce(p_customer_name, ''))) not between 1 and 120 then
    raise exception 'Customer name is required';
  end if;
  if p_delivery_area not in ('Noyyal', 'Annex') then raise exception 'Invalid delivery area'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'Order items must be a list';
  end if;
  if jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 40 then
    raise exception 'Order must contain between 1 and 40 items';
  end if;

  insert into public.customer_profiles (id, customer_name, campus, floor, block, room_number, updated_at)
  values (p_customer_id, trim(p_customer_name), trim(coalesce(p_campus, '')), trim(coalesce(p_floor, '')),
          trim(coalesce(p_block, '')), trim(coalesce(p_room_number, '')), now())
  on conflict (id) do update set customer_name = excluded.customer_name,
    campus = excluded.campus, floor = excluded.floor, block = excluded.block,
    room_number = excluded.room_number, updated_at = now();

  insert into public.orders (customer_id, status, payment, customer_name, campus, floor, block,
                             room_number, delivery_area)
  values (p_customer_id, 'Yet to be delivered', left(coalesce(p_payment, ''), 80), trim(p_customer_name),
          left(trim(coalesce(p_campus, '')), 80), left(trim(coalesce(p_floor, '')), 40),
          left(trim(coalesce(p_block, '')), 40), left(trim(coalesce(p_room_number, '')), 40), p_delivery_area)
  returning * into v_order;

  for v_item in
    select trim(item.product_name) as product_name, sum(item.quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as item(product_name text, quantity integer)
    group by trim(item.product_name)
  loop
    if v_item.product_name is null or v_item.product_name = '' or v_item.quantity not between 1 and 99 then
      raise exception 'Invalid product or quantity';
    end if;

    update public.products
      set stock = stock - v_item.quantity, updated_at = now()
      where name = v_item.product_name and is_active and stock >= v_item.quantity
      returning * into v_product;
    if not found then raise exception 'Product unavailable or stock is insufficient: %', v_item.product_name; end if;

    insert into public.order_items (order_id, product_id, product_name, quantity, unit_price_rupees)
    values (v_order.id, v_product.id, v_product.name, v_item.quantity, v_product.price_rupees);
    v_total := v_total + v_item.quantity * v_product.price_rupees;
    v_count := v_count + 1;
    v_lines := v_lines || jsonb_build_array(jsonb_build_object(
      'name', v_product.name, 'quantity', v_item.quantity,
      'price', v_product.price_rupees, 'subtotal', v_item.quantity * v_product.price_rupees
    ));
  end loop;

  if v_count = 0 then raise exception 'Order has no valid products'; end if;
  update public.orders set total_rupees = v_total where id = v_order.id returning * into v_order;

  return jsonb_build_object(
    'id', v_order.display_id, 'createdAt', v_order.created_at, 'status', v_order.status,
    'total', v_order.total_rupees, 'payment', v_order.payment, 'customerName', v_order.customer_name,
    'campus', v_order.campus, 'floor', v_order.floor, 'block', v_order.block,
    'roomNumber', v_order.room_number, 'wing', v_order.delivery_area, 'items', v_lines
  );
end;
$$;

revoke all on function public.place_order(uuid, text, text, text, text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.place_order(uuid, text, text, text, text, text, text, text, jsonb) to service_role;

create or replace function public.set_order_delivered(p_display_id text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update public.orders set status = 'Delivered', delivered_at = now()
    where display_id = p_display_id and status <> 'Delivered';
  if not found then raise exception 'Order not found'; end if;
end;
$$;

revoke all on function public.set_order_delivered(text) from public, anon, authenticated;
grant execute on function public.set_order_delivered(text) to service_role;
