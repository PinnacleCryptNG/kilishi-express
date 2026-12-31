-- Adds the website discount: a percentage off everything between two dates, set from the dashboard.
-- Nothing changes in the shop until someone sets one.
-- Run once in the Supabase SQL editor, before publishing the site. Safe to run again.

begin;

-- A discount for orders placed on the website, between two moments. 0 means none.
alter table public.shop_settings add column if not exists sale_percent integer not null default 0 check (sale_percent between 0 and 70);
alter table public.shop_settings add column if not exists sale_starts timestamptz;
alter table public.shop_settings add column if not exists sale_ends timestamptz;
-- What the discount was when the order was placed, so an old invoice never changes.
alter table public.orders add column if not exists sale_percent integer not null default 0;
alter table public.order_items add column if not exists list_price integer;

-- The discount running at this moment, or 0.
create or replace function private.sale_percent()
returns integer language sql stable security definer set search_path = '' as $$
  select coalesce((select sale_percent from public.shop_settings where now() >= sale_starts and now() < sale_ends), 0)
$$;

-- Whole naira. The site rounds the same way in salePrice().
create or replace function private.sale_price(price integer, percent integer)
returns integer language sql immutable set search_path = '' as $$
  select ((price::bigint * (100 - percent) + 50) / 100)::integer
$$;

create or replace function private.order_json(o public.orders)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'ref', o.ref, 'token', o.token, 'name', o.name,
    'fulfilment', o.fulfilment, 'payment', o.payment, 'note', o.note,
    'address', o.address, 'cityState', o.city_state, 'country', o.country,
    'subtotal', o.subtotal, 'deliveryFee', o.delivery_fee, 'salePercent', o.sale_percent,
    'total', o.subtotal + coalesce(o.delivery_fee, 0),
    'status', o.status, 'paidAt', o.paid_at, 'createdAt', o.created_at,
    'items', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'variantId', i.variant_id, 'productId', i.product_id, 'name', i.name,
        'label', i.label, 'unit', i.unit, 'unitPrice', i.unit_price, 'listPrice', i.list_price,
        'quantity', i.quantity) order by i.sort), '[]'::jsonb)
      from public.order_items i where i.order_id = o.id)
  )
$$;

create or replace function public.shop_catalogue(p jsonb default '{}')
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'prices', (select coalesce(jsonb_agg(jsonb_build_object(
        'productId', product_id, 'choiceId', choice_id, 'price', price)), '[]'::jsonb) from public.prices),
    'soldOut', (select coalesce(jsonb_agg(id), '[]'::jsonb) from public.variants where stock = 0),
    'photos', (select coalesce(jsonb_object_agg(id, photo_url), '{}'::jsonb)
        from public.products where photo_url is not null),
    'kadunaFee', (select kaduna_fee from public.shop_settings),
    -- Sent before it starts too, so an open page can change over on time.
    'sale', (select jsonb_build_object('percent', sale_percent, 'startsAt', sale_starts, 'endsAt', sale_ends,
        'on', now() >= sale_starts)
      from public.shop_settings where sale_percent > 0 and sale_ends > now())
  )
$$;

create or replace function public.shop_create_order(p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  o public.orders;
  line record;
  total bigint;
  lines integer;
  v_name text := trim(p ->> 'name');
  v_phone text := regexp_replace(coalesce(p ->> 'phone', ''), '\D', '', 'g');
  v_hash text := p ->> 'clientHash';
  v_kaduna boolean := p ->> 'fulfilment' = 'delivery' and p ->> 'area' = 'kaduna';
  v_sale integer := private.sale_percent();
  v_fee integer; -- stays empty outside Kaduna, until the shop agrees one
begin
  select * into o from public.orders where request_id = (p ->> 'requestId')::uuid;
  if o.id is not null then return private.order_json(o); end if;

  if length(coalesce(v_name, '')) not between 2 and 100
    or length(v_phone) not between 10 and 15
    or coalesce(p ->> 'fulfilment', '') not in ('pickup', 'delivery')
    or length(coalesce(p ->> 'note', '')) > 500
    or length(coalesce(p ->> 'address', '')) > 300
    or length(coalesce(p ->> 'cityState', '')) > 100
    or length(coalesce(p ->> 'country', '')) > 60
    or (p ->> 'fulfilment' = 'delivery' and (
      length(trim(coalesce(p ->> 'address', ''))) < 5
      or length(trim(coalesce(p ->> 'cityState', ''))) < 2
      or length(trim(coalesce(p ->> 'country', ''))) < 2))
  then return jsonb_build_object('error', 'invalid'); end if;

  -- Phone networks put many customers behind one address, so that limit is far looser.
  if (select count(*) from public.orders
      where phone = v_phone and created_at > now() - interval '1 hour') >= 8
    or (v_hash is not null and (select count(*) from public.orders
      where client_hash = v_hash and created_at > now() - interval '1 hour') >= 200)
  then return jsonb_build_object('error', 'too_many'); end if;

  select count(*) into lines from jsonb_array_elements(p -> 'items');
  if lines not between 1 and 60 then return jsonb_build_object('error', 'invalid'); end if;

  total := 0;
  for line in
    select w.variant_id, w.quantity, v.stock, v.label, pr.name, c.price
    from (select e ->> 'variantId' as variant_id, sum((e ->> 'quantity')::integer) as quantity
          from jsonb_array_elements(p -> 'items') e group by 1) w
    left join public.variants v on v.id = w.variant_id
    left join public.products pr on pr.id = v.product_id
    left join public.prices c on c.product_id = v.product_id and c.choice_id = v.choice_id
  loop
    if line.price is null or line.quantity not between 1 and 999 then
      return jsonb_build_object('error', 'invalid');
    end if;
    if line.stock < line.quantity then
      return jsonb_build_object('error', 'sold_out', 'left', line.stock,
        'variantId', line.variant_id, 'name', concat_ws(', ', line.name, nullif(line.label, '')));
    end if;
    total := total + private.sale_price(line.price, v_sale)::bigint * line.quantity;
  end loop;

  if total > 1000000000 then return jsonb_build_object('error', 'invalid'); end if;
  if total <> (p ->> 'expectedTotal')::bigint then
    return jsonb_build_object('error', 'price_changed');
  end if;

  if v_kaduna then
    select kaduna_fee into v_fee from public.shop_settings;
    if v_fee is distinct from (p ->> 'expectedFee')::integer then
      return jsonb_build_object('error', 'price_changed');
    end if;
  end if;

  loop
    begin
      insert into public.orders (ref, token, request_id, client_hash, name, phone,
        fulfilment, payment, note, address, city_state, country, subtotal, delivery_fee, sale_percent)
      values (private.new_ref(), replace(gen_random_uuid()::text, '-', ''),
        (p ->> 'requestId')::uuid, v_hash, v_name, v_phone, p ->> 'fulfilment',
        case when p ->> 'fulfilment' = 'pickup' and p ->> 'payment' = 'pay-at-pickup'
          then 'pay-at-pickup' else 'bank-transfer' end,
        case when p ->> 'fulfilment' = 'pickup' then trim(coalesce(p ->> 'note', '')) else '' end,
        case when p ->> 'fulfilment' = 'delivery' then trim(p ->> 'address') else '' end,
        case when p ->> 'fulfilment' = 'delivery' then case when v_kaduna then 'Kaduna State' else trim(p ->> 'cityState') end else '' end,
        case when p ->> 'fulfilment' = 'delivery' then case when v_kaduna then 'Nigeria' else trim(p ->> 'country') end else '' end,
        total, v_fee, v_sale)
      returning * into o;
      exit;
    exception when unique_violation then
      -- Either a double tap (hand back the first order) or a repeated reference.
      select * into o from public.orders where request_id = (p ->> 'requestId')::uuid;
      if o.id is not null then return private.order_json(o); end if;
    end;
  end loop;

  insert into public.order_items (order_id, variant_id, product_id, name, label, unit, unit_price, list_price, quantity, sort)
  select o.id, v.id, v.product_id, pr.name, v.label, pr.unit, private.sale_price(c.price, v_sale),
    case when v_sale > 0 then c.price end, w.quantity, w.sort
  from (select e.value ->> 'variantId' as variant_id, sum((e.value ->> 'quantity')::integer) as quantity,
          min(e.ordinality) as sort
        from jsonb_array_elements(p -> 'items') with ordinality e group by 1) w
  join public.variants v on v.id = w.variant_id
  join public.products pr on pr.id = v.product_id
  join public.prices c on c.product_id = v.product_id and c.choice_id = v.choice_id;

  insert into public.activity (who, order_id, what) values ('Website', o.id, 'Order placed');
  return private.order_json(o);
end $$;

create or replace function public.staff_sale(p jsonb default '{}')
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me public.staff := private.require_role(array['owner', 'manager']);
begin
  return (select jsonb_build_object(
    'today', (now() at time zone 'Africa/Lagos')::date,
    'percent', case when sale_ends > now() then sale_percent else 0 end,
    'on', private.sale_percent() > 0,
    'firstDay', (sale_starts at time zone 'Africa/Lagos')::date,
    'lastDay', (sale_ends at time zone 'Africa/Lagos')::date - 1) from public.shop_settings);
end $$;

-- Whole days in Kaduna: from the start of the first to midnight after the last. 0 percent turns it off.
create or replace function public.staff_save_sale(p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  me public.staff := private.require_role(array['owner', 'manager']);
  v_percent integer := (p ->> 'percent')::integer;
  v_first date := (p ->> 'firstDay')::date;
  v_last date := (p ->> 'lastDay')::date;
begin
  if v_percent = 0 then
    update public.shop_settings set sale_percent = 0, sale_starts = null, sale_ends = null where only_row;
    insert into public.activity (who, what) values (me.name, 'Discount turned off');
    return '{"ok": true}';
  end if;
  if v_percent is null or v_percent not between 1 and 70 or v_first is null or v_last is null
    or v_last < v_first or v_last - v_first > 60 or v_last < (now() at time zone 'Africa/Lagos')::date then
    raise exception 'invalid';
  end if;
  update public.shop_settings set sale_percent = v_percent,
    sale_starts = v_first::timestamp at time zone 'Africa/Lagos',
    sale_ends = (v_last + 1)::timestamp at time zone 'Africa/Lagos' where only_row;
  insert into public.activity (who, what) values (me.name, 'Discount set to ' || v_percent || '%, '
    || to_char(v_first, 'FMDD Mon') || ' to ' || to_char(v_last, 'FMDD Mon'));
  return '{"ok": true}';
end $$;

revoke execute on all functions in schema private from public;
revoke all on function public.shop_catalogue(jsonb), public.shop_create_order(jsonb),
  public.staff_sale(jsonb), public.staff_save_sale(jsonb) from public, anon, authenticated, service_role;
grant execute on function public.shop_catalogue(jsonb), public.shop_create_order(jsonb) to service_role;
grant execute on function public.staff_sale(jsonb), public.staff_save_sale(jsonb) to authenticated;
notify pgrst, 'reload schema';

commit;
