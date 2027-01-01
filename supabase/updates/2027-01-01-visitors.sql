-- Counts visits to the shop and where they come from, for the Visitors page in the dashboard.
-- Only totals are kept, never who a visitor was. Orders, prices and customers are not touched.
-- Run once in the Supabase SQL editor, before publishing the site. Safe to run again.

begin;

-- How many visits reached each step, by day and by where they came from.
-- Only totals: nothing here says who a visitor was.
create table if not exists public.visit_counts (
  day    date not null,
  source text not null,
  step   text not null check (step in ('visit', 'looked', 'added', 'opened')),
  total  integer not null default 0 check (total >= 0),
  primary key (day, source, step)
);
alter table public.visit_counts enable row level security;
revoke all on public.visit_counts from anon, authenticated;
-- Where the customer came from. Empty on orders from before this was counted.
alter table public.orders add column if not exists source text;

-- The places a visit can come from, or nothing for anything else. src/lib/visit.ts has the same list.
create or replace function private.known_source(said text)
returns text language sql immutable set search_path = '' as $$
  select case when said in ('instagram', 'tiktok', 'whatsapp', 'video', 'facebook', 'google', 'other', 'direct') then said end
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
        fulfilment, payment, note, address, city_state, country, subtotal, delivery_fee, sale_percent, source)
      values (private.new_ref(), replace(gen_random_uuid()::text, '-', ''),
        (p ->> 'requestId')::uuid, v_hash, v_name, v_phone, p ->> 'fulfilment',
        case when p ->> 'fulfilment' = 'pickup' and p ->> 'payment' = 'pay-at-pickup'
          then 'pay-at-pickup' else 'bank-transfer' end,
        case when p ->> 'fulfilment' = 'pickup' then trim(coalesce(p ->> 'note', '')) else '' end,
        case when p ->> 'fulfilment' = 'delivery' then trim(p ->> 'address') else '' end,
        case when p ->> 'fulfilment' = 'delivery' then case when v_kaduna then 'Kaduna State' else trim(p ->> 'cityState') end else '' end,
        case when p ->> 'fulfilment' = 'delivery' then case when v_kaduna then 'Nigeria' else trim(p ->> 'country') end else '' end,
        total, v_fee, v_sale, private.known_source(p ->> 'source'))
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

-- Adds one to each step a visit has just reached. Takes no name, number or address.
create or replace function public.shop_visit(p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare v_source text := private.known_source(p ->> 'source');
begin
  if v_source is null or jsonb_typeof(p -> 'steps') is distinct from 'array' then
    return jsonb_build_object('error', 'invalid');
  end if;
  -- Always in the same order, so two visits at once never wait on each other.
  insert into public.visit_counts as c (day, source, step, total)
  select distinct (now() at time zone 'Africa/Lagos')::date, v_source, e, 1
  from jsonb_array_elements_text(p -> 'steps') e
  where e in ('visit', 'looked', 'added', 'opened') order by 3
  on conflict (day, source, step) do update set total = c.total + 1;
  return '{"ok": true}';
end $$;

create or replace function public.staff_visits(p jsonb default '{}')
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  me public.staff := private.require_role(array['owner', 'manager']);
  span integer := least(greatest(coalesce((p ->> 'days')::integer, 7), 1), 366);
  today date := (now() at time zone 'Africa/Lagos')::date;
  since date := (select min(day) from public.visit_counts);
begin
  return (
    with seen as (select * from public.visit_counts where day > today - span),
    bought as (
      select o.source, count(*) as orders, sum(o.subtotal) as value from public.orders o
      where o.source is not null and o.status <> 'cancelled'
        and (o.created_at at time zone 'Africa/Lagos')::date > today - span
      group by o.source),
    places as (
      select source, coalesce(sum(total) filter (where step = 'visit'), 0) as visits
      from seen group by source)
    select jsonb_build_object(
      'since', since,
      -- Only when the whole period before was counted, so the two can be compared.
      'before', case when since <= today - span * 2 + 1 then (select coalesce(sum(total), 0) from public.visit_counts
        where step = 'visit' and day > today - span * 2 and day <= today - span) end,
      'steps', (select jsonb_build_object(
          'visit', coalesce(sum(total) filter (where step = 'visit'), 0),
          'looked', coalesce(sum(total) filter (where step = 'looked'), 0),
          'added', coalesce(sum(total) filter (where step = 'added'), 0),
          'opened', coalesce(sum(total) filter (where step = 'opened'), 0),
          'ordered', (select coalesce(sum(orders), 0) from bought)) from seen),
      'sources', (select coalesce(jsonb_agg(jsonb_build_object('source', source,
          'visits', coalesce(v.visits, 0), 'orders', coalesce(b.orders, 0), 'value', coalesce(b.value, 0))
          order by coalesce(v.visits, 0) desc, coalesce(b.orders, 0) desc, source), '[]'::jsonb)
        from places v full join bought b using (source)),
      'days', (select jsonb_agg(jsonb_build_object('day', to_char(d, 'YYYY-MM-DD'),
          'total', (select coalesce(sum(total), 0) from seen where step = 'visit' and day = d::date)) order by d)
        from generate_series((today - span + 1)::timestamp, today::timestamp, interval '1 day') d)));
end $$;

revoke execute on all functions in schema private from public;
revoke all on function public.shop_create_order(jsonb), public.shop_visit(jsonb),
  public.staff_visits(jsonb) from public, anon, authenticated, service_role;
grant execute on function public.shop_create_order(jsonb), public.shop_visit(jsonb) to service_role;
grant execute on function public.staff_visits(jsonb) to authenticated;
notify pgrst, 'reload schema';

commit;
