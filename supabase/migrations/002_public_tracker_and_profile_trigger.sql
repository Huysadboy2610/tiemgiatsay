-- Migration 002: Auto-create customer profile on Supabase Auth signup
-- + Safe public order tracker RPC (masks customer name, hides phone & address)

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'phone'), ''), ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.track_order_public(p_query text)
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
  where lower(o.order_code) = lower(trim(p_query))
     or (length(regexp_replace(p_query, '\D', '', 'g')) >= 8
         and regexp_replace(o.phone, '\D', '', 'g') = regexp_replace(p_query, '\D', '', 'g'))
  order by o.created_at desc
  limit 5;
$$;

revoke all on function public.track_order_public(text) from public;
grant execute on function public.track_order_public(text) to anon, authenticated;
