-- Migration 005:
-- 1. Upgrade orders status to 6-step workflow (migrate any old 'delivering' -> 'ready')
-- 2. Add pickup_date & customer_note columns to public.orders
-- 3. Create public.order_reviews table with RLS & unique(order_code)
-- 4. Create submit_order_review RPC & update track_order_public RPC

update public.orders
set status = 'ready'
where status = 'delivering';

alter table public.orders
  drop constraint if exists orders_status_check;

alter table public.orders
  add constraint orders_status_check
  check (status in ('received', 'washing', 'drying', 'finishing', 'ready', 'completed'));

alter table public.orders
  add column if not exists pickup_date date,
  add column if not exists customer_note text not null default '';

create table if not exists public.order_reviews (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique references public.orders(order_code) on delete cascade,
  customer_label text not null,
  rating smallint not null check (rating between 1 and 5),
  comment text not null default '' check (char_length(comment) <= 500),
  created_at timestamptz not null default now()
);

create index if not exists idx_order_reviews_created_at on public.order_reviews (created_at desc);

alter table public.order_reviews enable row level security;

create policy "order_reviews_public_read"
  on public.order_reviews for select
  to anon, authenticated
  using (true);

grant select on public.order_reviews to anon, authenticated;

create or replace function public.submit_order_review(
  p_order_code text,
  p_phone_last4 text,
  p_rating smallint,
  p_comment text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order record;
  v_review record;
  v_clean_last4 text;
begin
  if p_rating < 1 or p_rating > 5 then
    raise exception 'Rating must be between 1 and 5' using errcode = '22023';
  end if;

  if char_length(coalesce(trim(p_comment), '')) > 500 then
    raise exception 'Comment exceeds 500 characters' using errcode = '22023';
  end if;

  v_clean_last4 := regexp_replace(coalesce(p_phone_last4, ''), '\D', '', 'g');
  if length(v_clean_last4) <> 4 then
    raise exception 'Phone last 4 digits required' using errcode = '22023';
  end if;

  select order_code, customer_name, status
  into v_order
  from public.orders
  where lower(order_code) = lower(trim(p_order_code))
    and right(regexp_replace(phone, '\D', '', 'g'), 4) = v_clean_last4
  limit 1;

  if not found then
    raise exception 'Order not found or phone mismatch' using errcode = 'P0002';
  end if;

  if v_order.status <> 'completed' then
    raise exception 'Only completed orders can be reviewed' using errcode = '22023';
  end if;

  insert into public.order_reviews (order_code, customer_label, rating, comment)
  values (
    v_order.order_code,
    left(v_order.customer_name, 1) || '***',
    p_rating,
    trim(coalesce(p_comment, ''))
  )
  returning id, order_code, customer_label, rating, comment, created_at
  into v_review;

  return jsonb_build_object(
    'id', v_review.id,
    'orderCode', v_review.order_code,
    'customerLabel', v_review.customer_label,
    'rating', v_review.rating,
    'comment', v_review.comment,
    'createdAt', v_review.created_at
  );
end;
$$;

revoke all on function public.submit_order_review(text, text, smallint, text) from public;
grant execute on function public.submit_order_review(text, text, smallint, text) to anon, authenticated;

drop function if exists public.track_order_public(text, text);

create or replace function public.track_order_public(
  p_order_code text,
  p_phone_last4 text
)
returns table (
  order_code text,
  customer_label text,
  items_summary text,
  scent_name text,
  pickup_slot text,
  pickup_date date,
  customer_note text,
  total_price integer,
  status text,
  has_review boolean,
  created_at timestamptz
)
language sql
security definer
set search_path = ''
as $$
  select
    o.order_code,
    left(o.customer_name, 1) || '***' as customer_label,
    o.items_summary,
    o.scent_name,
    o.pickup_slot,
    o.pickup_date,
    o.customer_note,
    o.total_price,
    o.status,
    exists(select 1 from public.order_reviews r where r.order_code = o.order_code) as has_review,
    o.created_at
  from public.orders o
  where lower(o.order_code) = lower(trim(p_order_code))
    and length(regexp_replace(p_phone_last4, '\D', '', 'g')) = 4
    and right(regexp_replace(o.phone, '\D', '', 'g'), 4) = regexp_replace(p_phone_last4, '\D', '', 'g')
  limit 1;
$$;

revoke all on function public.track_order_public(text, text) from public;
grant execute on function public.track_order_public(text, text) to anon, authenticated;
