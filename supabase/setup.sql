-- Made by "npm run setup-sql" from schema.sql and src/lib/catalog.ts.
-- Paste all of this into the Supabase SQL editor and press Run.

-- Kilishi Express: orders, prices, stock and staff.
--
-- Nobody reads or writes a table directly. Every table is locked, and the site
-- goes through the functions below, which check who is asking:
--   * shop functions   only the website's own server can call them
--   * staff functions  only a signed-in person listed in "staff" can call them
-- Safe to run again: it never overwrites prices, stock, orders or staff.

create schema if not exists private;

-- Tables ---------------------------------------------------------------------

create table if not exists public.staff (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text not null,
  name       text not null,
  role       text not null check (role in ('owner', 'manager', 'staff')),
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id        text primary key,
  name      text not null,
  unit      text not null default 'pack' check (unit in ('pack', 'kg')),
  photo_url text,
  sort      integer not null default 0
);

create table if not exists public.prices (
  product_id text not null references public.products (id),
  choice_id  text not null,
  label      text not null,
  price      integer not null check (price between 1 and 100000000),
  sort       integer not null default 0,
  primary key (product_id, choice_id)
);

-- One row for each thing a customer can put in an order.
create table if not exists public.variants (
  id         text primary key,
  product_id text not null,
  choice_id  text not null,
  label      text not null,
  stock      integer check (stock between 0 and 1000000), -- empty means "not counted"
  sort       integer not null default 0,
  foreign key (product_id, choice_id) references public.prices (product_id, choice_id)
);

create table if not exists public.orders (
  id           uuid primary key default gen_random_uuid(),
  ref          text not null unique,
  token        text not null unique,
  request_id   uuid not null unique,
  client_hash  text,
  name         text not null,
  phone        text not null,
  fulfilment   text not null check (fulfilment in ('pickup', 'delivery')),
  payment      text not null check (payment in ('pay-at-pickup', 'bank-transfer')),
  note         text not null default '',
  address      text not null default '',
  city_state   text not null default '',
  country      text not null default '',
  subtotal     integer not null check (subtotal > 0),
  delivery_fee integer check (delivery_fee between 0 and 100000000),
  status       text not null default 'new'
               check (status in ('new', 'confirmed', 'ready', 'done', 'cancelled')),
  paid_at      timestamptz,
  stock_taken  boolean not null default false,
  created_at   timestamptz not null default now()
);
create index if not exists orders_created on public.orders (created_at desc);
create index if not exists orders_status on public.orders (status, created_at desc);
create index if not exists orders_paid on public.orders (paid_at) where paid_at is not null;
create index if not exists orders_phone on public.orders (phone, created_at);

-- Names and prices are copied in, so an old invoice never changes.
create table if not exists public.order_items (
  order_id   uuid not null references public.orders (id) on delete cascade,
  variant_id text not null,
  product_id text not null,
  name       text not null,
  label      text not null,
  unit       text not null,
  unit_price integer not null,
  quantity   integer not null check (quantity between 1 and 999),
  sort       integer not null,
  primary key (order_id, variant_id)
);

create table if not exists public.activity (
  id       bigint generated always as identity primary key,
  at       timestamptz not null default now(),
  who      text not null,
  order_id uuid references public.orders (id) on delete cascade,
  what     text not null
);
create index if not exists activity_order on public.activity (order_id, at);

-- One row: where customers pay, and the flat delivery fee inside Kaduna State.
create table if not exists public.shop_settings (
  only_row       boolean primary key default true check (only_row),
  bank_name      text not null default '',
  account_name   text not null default '',
  account_number text not null default '',
  kaduna_fee     integer not null default 2000 check (kaduna_fee between 0 and 1000000)
);
insert into public.shop_settings default values on conflict do nothing;

-- A discount for orders placed on the website, between two moments. 0 means none.
alter table public.shop_settings add column if not exists sale_percent integer not null default 0 check (sale_percent between 0 and 70);
alter table public.shop_settings add column if not exists sale_starts timestamptz;
alter table public.shop_settings add column if not exists sale_ends timestamptz;
-- What the discount was when the order was placed, so an old invoice never changes.
alter table public.orders add column if not exists sale_percent integer not null default 0;
alter table public.order_items add column if not exists list_price integer;

-- What customers said, in their own words. Only "shown" ones reach the shop.
create table if not exists public.reviews (
  id         uuid primary key default gen_random_uuid(),
  name       text not null default '' check (length(name) <= 60),
  place      text not null default '' check (length(place) <= 60),
  words      text not null check (length(words) between 2 and 600),
  source     text not null check (source in ('whatsapp', 'instagram', 'tiktok', 'google', 'shop')),
  product_id text references public.products (id),
  photo_url  text,
  shown      boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.reviews enable row level security;
revoke all on public.reviews from anon, authenticated;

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

alter table public.shop_settings enable row level security;
alter table public.staff       enable row level security;
alter table public.products    enable row level security;
alter table public.prices      enable row level security;
alter table public.variants    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;
alter table public.activity    enable row level security;
revoke all on public.staff, public.products, public.prices, public.variants,
  public.orders, public.order_items, public.activity, public.shop_settings from anon, authenticated;

-- Helpers --------------------------------------------------------------------

-- Returns the caller's staff row, or stops if they are not allowed.
create or replace function private.require_role(allowed text[])
returns public.staff language plpgsql stable security definer set search_path = '' as $$
declare me public.staff;
begin
  select * into me from public.staff where user_id = auth.uid() and active;
  if me.user_id is null or not (me.role = any (allowed)) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  return me;
end $$;

-- The places a visit can come from, or nothing for anything else. src/lib/visit.ts has the same list.
create or replace function private.known_source(said text)
returns text language sql immutable set search_path = '' as $$
  select case when said in ('instagram', 'tiktok', 'whatsapp', 'video', 'facebook', 'google', 'other', 'direct') then said end
$$;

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

-- Six characters with nothing that looks like something else.
create or replace function private.new_ref()
returns text language plpgsql volatile set search_path = '' as $$
declare
  alphabet constant text := '23456789ACDEFGHJKMNPQRTUVWXY';
  bytes bytea := decode(replace(gen_random_uuid()::text, '-', ''), 'hex');
  result text := 'KXP-';
  -- Bytes 6 and 8 of a uuid are partly fixed, so they are not used.
  spot integer;
begin
  foreach spot in array array[0, 1, 2, 3, 4, 5] loop
    result := result || substr(alphabet, get_byte(bytes, spot) % length(alphabet) + 1, 1);
  end loop;
  return result;
end $$;

-- Shop functions (website server only) ----------------------------------------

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

create or replace function public.shop_invoice(p jsonb)
returns jsonb language sql stable security definer set search_path = '' as $$
  select private.order_json(o) || jsonb_build_object('bank', (
    -- Only once there is a final amount to transfer, and only until it is paid.
    select jsonb_build_object('bankName', s.bank_name, 'accountName', s.account_name, 'accountNumber', s.account_number)
    from public.shop_settings s
    where s.account_number <> '' and o.payment = 'bank-transfer' and o.paid_at is null and o.status <> 'cancelled'
      and (o.fulfilment = 'pickup' or o.delivery_fee is not null)))
  from public.orders o where o.token = p ->> 'token'
$$;

create or replace function public.shop_reviews(p jsonb default '{}')
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'name', r.name, 'place', r.place, 'words', r.words,
    'source', r.source, 'productId', r.product_id, 'photo', r.photo_url) order by r.created_at desc), '[]'::jsonb)
  from (select * from public.reviews where shown order by created_at desc limit 12) r
$$;

-- Prices come from the tables, never from the browser.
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

-- Staff functions --------------------------------------------------------------

create or replace function public.staff_me(p jsonb default '{}')
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('userId', user_id, 'name', name, 'email', email, 'role', role)
  from public.staff where user_id = auth.uid() and active
$$;

create or replace function public.staff_orders(p jsonb default '{}')
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  me public.staff := private.require_role(array['owner', 'manager', 'staff']);
  q text := lower(trim(coalesce(p ->> 'search', '')));
  digits text := regexp_replace(q, '\D', '', 'g');
begin
  return jsonb_build_object(
    'counts', (select coalesce(jsonb_object_agg(status, n), '{}'::jsonb)
      from (select status, count(*) as n from public.orders group by status) s),
    'orders', (select coalesce(jsonb_agg(row order by created_at desc), '[]'::jsonb) from (
      select o.created_at, jsonb_build_object(
        'id', o.id, 'ref', o.ref, 'name', o.name, 'fulfilment', o.fulfilment,
        'cityState', o.city_state, 'status', o.status, 'paidAt', o.paid_at,
        'createdAt', o.created_at, 'needsFee', o.fulfilment = 'delivery' and o.delivery_fee is null,
        'total', o.subtotal + coalesce(o.delivery_fee, 0),
        'items', (select coalesce(jsonb_agg(jsonb_build_object('variantId', i.variant_id,
            'productId', i.product_id, 'name', i.name, 'label', i.label, 'unit', i.unit,
            'quantity', i.quantity) order by i.sort), '[]'::jsonb)
          from public.order_items i where i.order_id = o.id)) as row
      from public.orders o
      where case when q <> ''
        then strpos(lower(o.ref), q) > 0 or strpos(lower(o.name), q) > 0
          or (length(digits) >= 4 and strpos(o.phone, ltrim(digits, '0')) > 0)
        else coalesce(p ->> 'status', 'all') = 'all' or o.status = p ->> 'status' end
      order by o.created_at desc
      limit 50 offset greatest(0, coalesce((p ->> 'offset')::integer, 0))) x));
end $$;

create or replace function public.staff_order(p jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  me public.staff := private.require_role(array['owner', 'manager', 'staff']);
  o public.orders;
begin
  select * into o from public.orders where id = (p ->> 'id')::uuid;
  if o.id is null then return null; end if;
  return private.order_json(o) || jsonb_build_object('id', o.id, 'phone', o.phone,
    'activity', (select coalesce(jsonb_agg(jsonb_build_object('at', at, 'who', who, 'what', what)
      order by at desc, a.id desc), '[]'::jsonb) from public.activity a where a.order_id = o.id));
end $$;

create or replace function private.move_stock(o public.orders, direction integer)
returns void language plpgsql volatile security definer set search_path = '' as $$
declare short record;
begin
  perform 1 from public.variants v join public.order_items i on i.variant_id = v.id
    where i.order_id = o.id order by v.id for update of v;
  if direction < 0 then
    select i.name, i.label, v.stock into short
      from public.order_items i join public.variants v on v.id = i.variant_id
      where i.order_id = o.id and v.stock < i.quantity limit 1;
    if found then
      raise exception 'not_enough_stock:%:%', short.stock, concat_ws(', ', short.name, nullif(short.label, ''));
    end if;
  end if;
  update public.variants v set stock = v.stock + direction * i.quantity
    from public.order_items i where i.order_id = o.id and i.variant_id = v.id and v.stock is not null;
end $$;

-- change: status | paid | fee
create or replace function public.staff_update_order(p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  me public.staff := private.require_role(array['owner', 'manager', 'staff']);
  o public.orders;
  next_status text;
  said text;
begin
  select * into o from public.orders where id = (p ->> 'id')::uuid for update;
  if o.id is null then raise exception 'not_found'; end if;
  next_status := o.status;

  if p ->> 'change' = 'status' then
    next_status := p ->> 'value';
    if next_status is null or next_status not in ('new', 'confirmed', 'ready', 'done', 'cancelled') then
      raise exception 'invalid';
    end if;
    if next_status = o.status then return public.staff_order(p); end if;
    said := case next_status when 'new' then 'Moved back to new' when 'confirmed' then 'Confirmed the order'
      when 'ready' then case when o.fulfilment = 'pickup' then 'Marked ready for pickup' else 'Sent out for delivery' end
      when 'done' then case when o.fulfilment = 'pickup' then 'Marked collected' else 'Marked delivered' end
      else 'Cancelled the order' end;
  elsif p ->> 'change' = 'paid' then
    if o.status = 'cancelled' then raise exception 'cancelled'; end if;
    if (p ->> 'value')::boolean then
      if o.paid_at is not null then return public.staff_order(p); end if;
      if o.fulfilment = 'delivery' and o.delivery_fee is null then raise exception 'fee_first'; end if;
      update public.orders set paid_at = now() where id = o.id;
      if o.status = 'new' then next_status := 'confirmed'; end if;
      said := 'Marked paid';
    else
      if o.paid_at is null then return public.staff_order(p); end if;
      update public.orders set paid_at = null where id = o.id;
      said := 'Marked not paid';
    end if;
  elsif p ->> 'change' = 'fee' then
    if o.fulfilment <> 'delivery' then raise exception 'invalid'; end if;
    if o.paid_at is not null then raise exception 'already_paid'; end if;
    update public.orders set delivery_fee = (p ->> 'value')::integer where id = o.id;
    said := case when p ->> 'value' is null then 'Removed the delivery fee'
      else 'Set delivery to ₦' || to_char((p ->> 'value')::integer, 'FM999,999,999') end;
  else
    raise exception 'invalid';
  end if;

  -- Stock leaves the shelf when an order is confirmed and returns if it is undone.
  if next_status in ('confirmed', 'ready', 'done') and not o.stock_taken then
    perform private.move_stock(o, -1);
    update public.orders set stock_taken = true where id = o.id;
  elsif next_status in ('new', 'cancelled') and o.stock_taken then
    perform private.move_stock(o, 1);
    update public.orders set stock_taken = false where id = o.id;
  end if;
  update public.orders set status = next_status where id = o.id;
  insert into public.activity (who, order_id, what) values (me.name, o.id, said);
  return public.staff_order(p);
end $$;

-- For clearing out test orders. A paid order is a money record, so it always stays.
create or replace function public.staff_delete_order(p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  me public.staff := private.require_role(array['owner']);
  o public.orders;
begin
  select * into o from public.orders where id = (p ->> 'id')::uuid for update;
  if o.id is null then return '{"ok": true}'; end if; -- already gone
  if o.status <> 'cancelled' then raise exception 'cancel_first'; end if;
  if o.paid_at is not null then raise exception 'was_paid'; end if;
  delete from public.orders where id = o.id; -- takes its items and history with it
  insert into public.activity (who, what) values (me.name, 'Deleted order ' || o.ref);
  return '{"ok": true}';
end $$;

create or replace function public.staff_products(p jsonb default '{}')
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me public.staff := private.require_role(array['owner', 'manager', 'staff']);
begin
  return (select jsonb_agg(jsonb_build_object('id', pr.id, 'name', pr.name, 'unit', pr.unit, 'photo', pr.photo_url,
    'prices', (select jsonb_agg(jsonb_build_object('choiceId', c.choice_id, 'label', c.label, 'price', c.price) order by c.sort)
      from public.prices c where c.product_id = pr.id),
    'variants', (select jsonb_agg(jsonb_build_object('id', v.id, 'label', v.label, 'stock', v.stock) order by v.sort)
      from public.variants v where v.product_id = pr.id)) order by pr.sort)
    from public.products pr);
end $$;

create or replace function public.staff_set_stock(p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  me public.staff := private.require_role(array['owner', 'manager', 'staff']);
  v public.variants;
begin
  update public.variants set stock = (p ->> 'stock')::integer where id = p ->> 'id' returning * into v;
  if v.id is null then raise exception 'not_found'; end if;
  insert into public.activity (who, what) values (me.name,
    'Stock of ' || v.id || ' set to ' || coalesce(v.stock::text, 'not counted'));
  return '{"ok": true}';
end $$;

create or replace function public.staff_set_price(p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare me public.staff := private.require_role(array['owner', 'manager']);
begin
  update public.prices set price = (p ->> 'price')::integer
    where product_id = p ->> 'productId' and choice_id = p ->> 'choiceId';
  if not found then raise exception 'not_found'; end if;
  insert into public.activity (who, what) values (me.name,
    'Price of ' || concat_ws(' ', p ->> 'productId', p ->> 'choiceId') || ' set to ' || (p ->> 'price'));
  return '{"ok": true}';
end $$;

-- The site calls this without a photo first, to check permission before uploading.
create or replace function public.staff_set_photo(p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare me public.staff := private.require_role(array['owner', 'manager']);
begin
  if not exists (select 1 from public.products where id = p ->> 'productId') then raise exception 'not_found'; end if;
  if p ? 'photo' then
    update public.products set photo_url = p ->> 'photo' where id = p ->> 'productId';
    insert into public.activity (who, what) values (me.name, 'Photo changed for ' || (p ->> 'productId'));
  end if;
  return '{"ok": true}';
end $$;

-- Paid orders only, by the day they were paid in Kaduna.
create or replace function public.staff_sales(p jsonb default '{}')
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  me public.staff := private.require_role(array['owner', 'manager']);
  span integer := least(greatest(coalesce((p ->> 'days')::integer, 30), 1), 366);
  today date := (now() at time zone 'Africa/Lagos')::date;
begin
  return (
    with paid as (
      select o.*, (o.paid_at at time zone 'Africa/Lagos')::date as day,
        o.subtotal + coalesce(o.delivery_fee, 0) as total
      from public.orders o where o.paid_at is not null and o.status <> 'cancelled'
    ), here as (select * from paid where day > today - span),
    before as (select * from paid where day > today - span * 2 and day <= today - span)
    select jsonb_build_object(
      'total', (select coalesce(sum(total), 0) from here),
      'orders', (select count(*) from here),
      'before', (select coalesce(sum(total), 0) from before),
      'delivery', (select coalesce(sum(delivery_fee), 0) from here),
      'unpaid', (select coalesce(sum(subtotal + coalesce(delivery_fee, 0)), 0) from public.orders
        where paid_at is null and status <> 'cancelled'),
      'days', (select jsonb_agg(jsonb_build_object('day', to_char(d, 'YYYY-MM-DD'),
          'total', (select coalesce(sum(total), 0) from here where day = d::date)) order by d)
        from generate_series((today - span + 1)::timestamp, today::timestamp, interval '1 day') d),
      'products', (select coalesce(jsonb_agg(x order by x.total desc), '[]'::jsonb) from (
        select i.variant_id as "variantId", i.product_id as "productId", i.name, i.label, i.unit,
          sum(i.quantity) as quantity, sum(i.quantity * i.unit_price::bigint) as total
        from here join public.order_items i on i.order_id = here.id
        group by i.variant_id, i.product_id, i.name, i.label, i.unit order by 7 desc limit 10) x)));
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

create or replace function public.staff_reviews(p jsonb default '{}')
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me public.staff := private.require_role(array['owner', 'manager']);
begin
  return (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', name, 'place', place, 'words', words,
    'source', source, 'productId', product_id, 'photo', photo_url, 'shown', shown) order by created_at desc), '[]'::jsonb)
    from public.reviews);
end $$;

-- Without an id it adds a review; with one it changes that review.
create or replace function public.staff_save_review(p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  me public.staff := private.require_role(array['owner', 'manager']);
  v_id uuid := coalesce((p ->> 'id')::uuid, gen_random_uuid());
begin
  if p ->> 'id' is not null and not exists (select 1 from public.reviews where id = v_id) then
    raise exception 'not_found';
  end if;
  insert into public.reviews as r (id, name, place, words, source, product_id, photo_url, shown)
    values (v_id, trim(coalesce(p ->> 'name', '')), trim(coalesce(p ->> 'place', '')), trim(p ->> 'words'), p ->> 'source',
      nullif(p ->> 'productId', ''), p ->> 'photo', coalesce((p ->> 'shown')::boolean, false))
  on conflict (id) do update set name = excluded.name, place = excluded.place, words = excluded.words,
    source = excluded.source, product_id = excluded.product_id, photo_url = excluded.photo_url, shown = excluded.shown;
  insert into public.activity (who, what) values (me.name, 'Review saved: ' || left(trim(p ->> 'words'), 40));
  return '{"ok": true}';
end $$;

create or replace function public.staff_delete_review(p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  me public.staff := private.require_role(array['owner', 'manager']);
  v_words text;
begin
  delete from public.reviews where id = (p ->> 'id')::uuid returning words into v_words;
  if v_words is not null then
    insert into public.activity (who, what) values (me.name, 'Review deleted: ' || left(v_words, 40));
  end if;
  return '{"ok": true}';
end $$;

create or replace function public.staff_settings(p jsonb default '{}')
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me public.staff := private.require_role(array['owner']);
begin
  return (select jsonb_build_object('bankName', bank_name, 'accountName', account_name,
    'accountNumber', account_number, 'kadunaFee', kaduna_fee) from public.shop_settings);
end $$;

-- Owners only: whoever changes this decides where customers send money.
create or replace function public.staff_save_settings(p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  me public.staff := private.require_role(array['owner']);
  v_bank text := trim(coalesce(p ->> 'bankName', ''));
  v_name text := trim(coalesce(p ->> 'accountName', ''));
  v_number text := regexp_replace(coalesce(p ->> 'accountNumber', ''), '\s', '', 'g');
  was public.shop_settings;
begin
  if not ((v_bank = '' and v_name = '' and v_number = '')
    or (length(v_bank) between 2 and 60 and length(v_name) between 2 and 100 and v_number ~ '^[0-9]{10}$')) then
    raise exception 'invalid';
  end if;
  select * into was from public.shop_settings for update;
  update public.shop_settings set bank_name = v_bank, account_name = v_name, account_number = v_number,
    kaduna_fee = (p ->> 'kadunaFee')::integer
    where only_row; -- Supabase refuses updates without a where
  if (was.bank_name, was.account_name, was.account_number) is distinct from (v_bank, v_name, v_number) then
    insert into public.activity (who, what) values (me.name, 'Bank details changed');
  end if;
  if was.kaduna_fee is distinct from (p ->> 'kadunaFee')::integer then
    insert into public.activity (who, what) values (me.name, 'Kaduna delivery fee set to ' || (p ->> 'kadunaFee'));
  end if;
  return '{"ok": true}';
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

create or replace function public.staff_people(p jsonb default '{}')
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me public.staff := private.require_role(array['owner']);
begin
  return (select jsonb_agg(jsonb_build_object('userId', user_id, 'name', name, 'email', email,
    'role', role, 'active', active, 'me', user_id = me.user_id) order by created_at) from public.staff);
end $$;

create or replace function public.staff_save_person(p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  me public.staff := private.require_role(array['owner']);
  target uuid := (p ->> 'userId')::uuid;
begin
  if target = me.user_id then raise exception 'not_yourself'; end if;
  if p ->> 'role' = 'owner' or exists (select 1 from public.staff where user_id = target and role = 'owner') then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  insert into public.staff (user_id, email, name, role)
    values (target, lower(trim(p ->> 'email')), trim(p ->> 'name'), p ->> 'role')
  on conflict (user_id) do update set role = excluded.role, name = excluded.name,
    active = coalesce((p ->> 'active')::boolean, true);
  insert into public.activity (who, what) values (me.name,
    case when coalesce((p ->> 'active')::boolean, true) then 'Gave access to ' else 'Removed access for ' end || (p ->> 'name'));
  return '{"ok": true}';
end $$;

-- Run once by hand in the SQL editor to name the owner. Not reachable from the site.
create or replace function private.make_owner(owner_email text, owner_name text)
returns text language plpgsql volatile security definer set search_path = '' as $$
declare who uuid;
begin
  select id into who from auth.users where lower(email) = lower(trim(owner_email));
  if who is null then return 'No user with that email yet. Add them under Authentication, Users first.'; end if;
  insert into public.staff (user_id, email, name, role) values (who, lower(trim(owner_email)), owner_name, 'owner')
    on conflict (user_id) do update set role = 'owner', name = excluded.name, active = true;
  return owner_name || ' is now an owner.';
end $$;

-- Who may call what -------------------------------------------------------------

revoke all on schema private from public;
revoke execute on all functions in schema private from public;

do $$
declare f record;
begin
  for f in select p.oid::regprocedure as signature, p.proname as name
    from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and (p.proname like 'shop\_%' or p.proname like 'staff\_%')
  loop
    execute format('revoke all on function %s from public, anon, authenticated, service_role', f.signature);
    execute format('grant execute on function %s to %s', f.signature,
      case when f.name like 'shop\_%' then 'service_role' else 'authenticated' end);
  end loop;
end $$;

-- Starting products and prices ----------------------------------------------------

insert into public.products (id, name, unit, sort) values
  ('spicy-regular', 'Spicy Kilishi', 'pack', 0),
  ('honey-regular', 'Honey Kilishi', 'pack', 1),
  ('tigernut-regular', 'Tiger Nut Kilishi', 'pack', 2),
  ('spicy-wholesale', 'Spicy Wholesale Kilishi', 'pack', 3),
  ('honey-wholesale', 'Honey Wholesale Kilishi', 'pack', 4),
  ('tigernut-wholesale', 'Tiger-nut Wholesale Kilishi', 'pack', 5),
  ('bundle-spicy-10', '10-in-1 Spicy Kilishi', 'pack', 6),
  ('bundle-other-10', '10-in-1 Honey or Tiger Nut Kilishi', 'pack', 7),
  ('unbranded-dozen', 'Unbranded Kilishi', 'pack', 8),
  ('ram-mutton', 'Ram and Mutton Kilishi', 'pack', 9),
  ('beef-floss', 'Beef Floss', 'pack', 10),
  ('chicken-floss', 'Chicken Floss', 'pack', 11),
  ('kuli-kuli', 'Kuli Kuli', 'kg', 12),
  ('suya-spice', 'Suya Spice', 'pack', 13)
on conflict (id) do nothing;

insert into public.prices (product_id, choice_id, label, price, sort) values
  ('spicy-regular', '100g', '100g', 2500, 0),
  ('spicy-regular', '250g', '250g', 5000, 1),
  ('spicy-regular', '500g', '500g', 10000, 2),
  ('honey-regular', '100g', '100g', 3000, 0),
  ('honey-regular', '250g', '250g', 6000, 1),
  ('honey-regular', '500g', '500g', 12000, 2),
  ('tigernut-regular', '100g', '100g', 3000, 0),
  ('tigernut-regular', '250g', '250g', 6000, 1),
  ('tigernut-regular', '500g', '500g', 12000, 2),
  ('spicy-wholesale', '1kg', '1kg', 21000, 0),
  ('spicy-wholesale', '2kg', '2kg', 42000, 1),
  ('spicy-wholesale', '3kg', '3kg', 63000, 2),
  ('spicy-wholesale', '4kg', '4kg', 84000, 3),
  ('spicy-wholesale', '5kg', '5kg', 105000, 4),
  ('honey-wholesale', '1kg', '1kg', 24000, 0),
  ('honey-wholesale', '2kg', '2kg', 48000, 1),
  ('honey-wholesale', '3kg', '3kg', 72000, 2),
  ('honey-wholesale', '4kg', '4kg', 96000, 3),
  ('honey-wholesale', '5kg', '5kg', 120000, 4),
  ('tigernut-wholesale', '1kg', '1kg', 24000, 0),
  ('tigernut-wholesale', '2kg', '2kg', 48000, 1),
  ('tigernut-wholesale', '3kg', '3kg', 72000, 2),
  ('tigernut-wholesale', '4kg', '4kg', 96000, 3),
  ('tigernut-wholesale', '5kg', '5kg', 120000, 4),
  ('bundle-spicy-10', '', '', 16000, 0),
  ('bundle-other-10', '', '', 18000, 0),
  ('unbranded-dozen', '', '', 27500, 0),
  ('ram-mutton', '500g', '500g', 16000, 0),
  ('ram-mutton', '1kg', '1kg', 32000, 1),
  ('ram-mutton', '2kg', '2kg', 64000, 2),
  ('beef-floss', 'small', 'Small', 2500, 0),
  ('beef-floss', '500g', '500g', 20000, 1),
  ('beef-floss', '1kg', '1kg', 40000, 2),
  ('chicken-floss', 'small', 'Small', 3000, 0),
  ('chicken-floss', '500g', '500g', 25000, 1),
  ('chicken-floss', '1kg', '1kg', 50000, 2),
  ('kuli-kuli', '', '', 6000, 0),
  ('suya-spice', 'small', 'Small', 2000, 0),
  ('suya-spice', '1kg', '1kg', 20000, 1)
on conflict do nothing;

insert into public.variants (id, product_id, choice_id, label, sort) values
  ('spicy-regular|heat=hot|size=100g', 'spicy-regular', '100g', '100g, Hot', 0),
  ('spicy-regular|heat=extra-hot|size=100g', 'spicy-regular', '100g', '100g, Extra Hot', 1),
  ('spicy-regular|heat=hot|size=250g', 'spicy-regular', '250g', '250g, Hot', 2),
  ('spicy-regular|heat=extra-hot|size=250g', 'spicy-regular', '250g', '250g, Extra Hot', 3),
  ('spicy-regular|heat=hot|size=500g', 'spicy-regular', '500g', '500g, Hot', 4),
  ('spicy-regular|heat=extra-hot|size=500g', 'spicy-regular', '500g', '500g, Extra Hot', 5),
  ('honey-regular|size=100g', 'honey-regular', '100g', '100g', 0),
  ('honey-regular|size=250g', 'honey-regular', '250g', '250g', 1),
  ('honey-regular|size=500g', 'honey-regular', '500g', '500g', 2),
  ('tigernut-regular|size=100g', 'tigernut-regular', '100g', '100g', 0),
  ('tigernut-regular|size=250g', 'tigernut-regular', '250g', '250g', 1),
  ('tigernut-regular|size=500g', 'tigernut-regular', '500g', '500g', 2),
  ('spicy-wholesale|heat=hot|weight=1kg', 'spicy-wholesale', '1kg', '1kg, Hot', 0),
  ('spicy-wholesale|heat=extra-hot|weight=1kg', 'spicy-wholesale', '1kg', '1kg, Extra Hot', 1),
  ('spicy-wholesale|heat=hot|weight=2kg', 'spicy-wholesale', '2kg', '2kg, Hot', 2),
  ('spicy-wholesale|heat=extra-hot|weight=2kg', 'spicy-wholesale', '2kg', '2kg, Extra Hot', 3),
  ('spicy-wholesale|heat=hot|weight=3kg', 'spicy-wholesale', '3kg', '3kg, Hot', 4),
  ('spicy-wholesale|heat=extra-hot|weight=3kg', 'spicy-wholesale', '3kg', '3kg, Extra Hot', 5),
  ('spicy-wholesale|heat=hot|weight=4kg', 'spicy-wholesale', '4kg', '4kg, Hot', 6),
  ('spicy-wholesale|heat=extra-hot|weight=4kg', 'spicy-wholesale', '4kg', '4kg, Extra Hot', 7),
  ('spicy-wholesale|heat=hot|weight=5kg', 'spicy-wholesale', '5kg', '5kg, Hot', 8),
  ('spicy-wholesale|heat=extra-hot|weight=5kg', 'spicy-wholesale', '5kg', '5kg, Extra Hot', 9),
  ('honey-wholesale|weight=1kg', 'honey-wholesale', '1kg', '1kg', 0),
  ('honey-wholesale|weight=2kg', 'honey-wholesale', '2kg', '2kg', 1),
  ('honey-wholesale|weight=3kg', 'honey-wholesale', '3kg', '3kg', 2),
  ('honey-wholesale|weight=4kg', 'honey-wholesale', '4kg', '4kg', 3),
  ('honey-wholesale|weight=5kg', 'honey-wholesale', '5kg', '5kg', 4),
  ('tigernut-wholesale|weight=1kg', 'tigernut-wholesale', '1kg', '1kg', 0),
  ('tigernut-wholesale|weight=2kg', 'tigernut-wholesale', '2kg', '2kg', 1),
  ('tigernut-wholesale|weight=3kg', 'tigernut-wholesale', '3kg', '3kg', 2),
  ('tigernut-wholesale|weight=4kg', 'tigernut-wholesale', '4kg', '4kg', 3),
  ('tigernut-wholesale|weight=5kg', 'tigernut-wholesale', '5kg', '5kg', 4),
  ('bundle-spicy-10|heat=hot', 'bundle-spicy-10', '', 'Hot', 0),
  ('bundle-spicy-10|heat=extra-hot', 'bundle-spicy-10', '', 'Extra Hot', 1),
  ('bundle-other-10|flavor=honey', 'bundle-other-10', '', 'Honey', 0),
  ('bundle-other-10|flavor=tigernut', 'bundle-other-10', '', 'Tiger nut', 1),
  ('unbranded-dozen', 'unbranded-dozen', '', '', 0),
  ('ram-mutton|size=500g', 'ram-mutton', '500g', '500g', 0),
  ('ram-mutton|size=1kg', 'ram-mutton', '1kg', '1kg', 1),
  ('ram-mutton|size=2kg', 'ram-mutton', '2kg', '2kg', 2),
  ('beef-floss|size=small', 'beef-floss', 'small', 'Small', 0),
  ('beef-floss|size=500g', 'beef-floss', '500g', '500g', 1),
  ('beef-floss|size=1kg', 'beef-floss', '1kg', '1kg', 2),
  ('chicken-floss|size=small', 'chicken-floss', 'small', 'Small', 0),
  ('chicken-floss|size=500g', 'chicken-floss', '500g', '500g', 1),
  ('chicken-floss|size=1kg', 'chicken-floss', '1kg', '1kg', 2),
  ('kuli-kuli', 'kuli-kuli', '', '', 0),
  ('suya-spice|size=small', 'suya-spice', 'small', 'Small', 0),
  ('suya-spice|size=1kg', 'suya-spice', '1kg', '1kg', 1)
on conflict (id) do nothing;

-- Product photos -------------------------------------------------------------------

insert into storage.buckets (id, name, public) values ('products', 'products', true)
on conflict (id) do nothing;
