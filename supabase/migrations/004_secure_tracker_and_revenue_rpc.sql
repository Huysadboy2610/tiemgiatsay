-- Migration 004:
-- 1. Require Order Code + last 4 digits of phone for public order tracking (prevents phone-only enumeration)
-- 2. Add server-side Admin Revenue Aggregation RPC in Vietnam Timezone (Asia/Ho_Chi_Minh, UTC+7)

drop function if exists public.track_order_public(text);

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
  total_price integer,
  status text,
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
    o.total_price,
    o.status,
    o.created_at
  from public.orders o
  where lower(o.order_code) = lower(trim(p_order_code))
    and length(regexp_replace(p_phone_last4, '\D', '', 'g')) = 4
    and right(regexp_replace(o.phone, '\D', '', 'g'), 4) = regexp_replace(p_phone_last4, '\D', '', 'g')
  limit 1;
$$;

revoke all on function public.track_order_public(text, text) from public;
grant execute on function public.track_order_public(text, text) to anon, authenticated;

create or replace function public.get_admin_revenue_summary()
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_role text;
  v_today date;
  v_month text;
  v_result jsonb;
begin
  v_role := (select auth.jwt()) -> 'app_metadata' ->> 'role';
  if v_role is distinct from 'admin' then
    raise exception 'Admin privileges required' using errcode = '42501';
  end if;

  v_today := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  v_month := to_char(now() at time zone 'Asia/Ho_Chi_Minh', 'YYYY-MM');

  select jsonb_build_object(
    'totalOrders', count(*),
    'activeOrders', count(*) filter (where status <> 'completed'),
    'completedOrders', count(*) filter (where status = 'completed'),
    'totalRevenue', coalesce(sum(total_price), 0),
    'actualRevenue', coalesce(sum(total_price) filter (where status = 'completed'), 0),
    'pendingRevenue', coalesce(sum(total_price) filter (where status <> 'completed'), 0),
    'todayRevenue', coalesce(sum(total_price) filter (where (created_at at time zone 'Asia/Ho_Chi_Minh')::date = v_today), 0),
    'monthRevenue', coalesce(sum(total_price) filter (where to_char(created_at at time zone 'Asia/Ho_Chi_Minh', 'YYYY-MM') = v_month), 0),
    'zaloRevenue', coalesce(sum(total_price) filter (where channel = 'zalo'), 0),
    'whatsappRevenue', coalesce(sum(total_price) filter (where channel = 'whatsapp'), 0),
    'walkInRevenue', coalesce(sum(total_price) filter (where channel = 'walk-in'), 0)
  )
  into v_result
  from public.orders;

  return v_result;
end;
$$;

revoke all on function public.get_admin_revenue_summary() from public, anon;
grant execute on function public.get_admin_revenue_summary() to authenticated;
