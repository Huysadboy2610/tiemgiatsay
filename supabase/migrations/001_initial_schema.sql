-- =====================================================================
-- Giặt Sấy Tấn Nhi (Đà Nẵng) — Production PostgreSQL Schema & RLS
-- Applied to Supabase project: giat-say-tan-nhi (ap-southeast-1)
-- =====================================================================

-- 1. Profiles (linked to auth.users; admin privilege lives in JWT app_metadata)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (
    (select auth.uid()) = id
    or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

create policy "profiles_insert_own_customer"
  on public.profiles for insert
  to authenticated
  with check (
    (select auth.uid()) = id
    and role = 'customer'
  );

create policy "profiles_update_own_customer"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check (
    (select auth.uid()) = id
    and role = 'customer'
  );

-- 2. Orders (high-traffic indexed)
create table if not exists public.orders (
  id bigint generated always as identity primary key,
  order_code text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  phone text not null,
  district text not null,
  address text not null,
  pickup_slot text not null,
  scent_name text not null,
  items_summary text not null,
  weight_kg numeric(6,2) not null default 0 check (weight_kg >= 0),
  total_price integer not null default 0 check (total_price >= 0),
  status text not null default 'received' check (status in ('received', 'washing', 'drying', 'delivering', 'completed')),
  channel text not null default 'zalo' check (channel in ('zalo', 'whatsapp', 'walk-in')),
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_user_id_created_at on public.orders (user_id, created_at desc);
create index if not exists idx_orders_status_created_at on public.orders (status, created_at desc);
create index if not exists idx_orders_phone on public.orders (phone);

alter table public.orders enable row level security;

create policy "orders_select_own_or_admin"
  on public.orders for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

create policy "orders_insert_guest"
  on public.orders for insert
  to anon
  with check (
    user_id is null
    and status = 'received'
    and channel in ('zalo', 'whatsapp')
  );

create policy "orders_insert_authenticated_or_admin"
  on public.orders for insert
  to authenticated
  with check (
    (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    or (
      (user_id is null or user_id = (select auth.uid()))
      and status = 'received'
      and channel in ('zalo', 'whatsapp')
    )
  );

create policy "orders_update_admin_only"
  on public.orders for update
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "orders_delete_admin_only"
  on public.orders for delete
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- 3. Saved customer addresses
create table if not exists public.saved_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  district_id text not null,
  address text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_saved_addresses_user_id on public.saved_addresses (user_id);

alter table public.saved_addresses enable row level security;

create policy "saved_addresses_select_own"
  on public.saved_addresses for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "saved_addresses_insert_own"
  on public.saved_addresses for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "saved_addresses_update_own"
  on public.saved_addresses for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "saved_addresses_delete_own"
  on public.saved_addresses for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 4. Shop Pricing (singleton row; public read, admin-only write)
create table if not exists public.shop_pricing (
  id smallint primary key default 1 check (id = 1),
  min_flat_kg numeric(5,2) not null default 3,
  min_flat_price integer not null default 30000,
  per_kg_price integer not null default 10000,
  freeship_kg numeric(5,2) not null default 5,
  freeship_amount integer not null default 100000,
  special_prices jsonb not null default '{"blanket":35000,"bedsheet":25000,"sneakers":30000,"heavy-jacket":25000}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.shop_pricing enable row level security;

create policy "shop_pricing_public_read"
  on public.shop_pricing for select
  to anon, authenticated
  using (true);

create policy "shop_pricing_admin_update"
  on public.shop_pricing for update
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Seed default pricing row
insert into public.shop_pricing (id)
values (1)
on conflict (id) do nothing;

-- Explicit minimal grants for Data API
grant select on public.shop_pricing to anon, authenticated;
grant update on public.shop_pricing to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant insert on public.orders to anon;
grant select, insert, update, delete on public.orders to authenticated;
grant usage, select on sequence public.orders_id_seq to anon, authenticated;
grant select, insert, update, delete on public.saved_addresses to authenticated;
