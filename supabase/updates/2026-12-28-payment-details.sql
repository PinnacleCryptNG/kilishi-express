-- Bank details on invoices, and the flat delivery fee inside Kaduna State.
-- For a shop that is already set up. Paste into the Supabase SQL editor and run
-- it before the matching site version goes live. Safe to run twice: saved bank
-- details, orders, prices and stock are kept.
begin;

-- One row: where customers pay, and the flat delivery fee inside Kaduna State.
create table if not exists public.shop_settings (
  only_row       boolean primary key default true check (only_row),
  bank_name      text not null default '',
  account_name   text not null default '',
  account_number text not null default '',
  kaduna_fee     integer not null default 2000 check (kaduna_fee between 0 and 1000000)
);
insert into public.shop_settings default values on conflict do nothing;

alter table public.shop_settings enable row level security;
revoke all on public.shop_settings from anon, authenticated;

create or replace function public.shop_catalogue(p jsonb default '{}')
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'prices', (select coalesce(jsonb_agg(jsonb_build_object(
        'productId', product_id, 'choiceId', choice_id, 'price', price)), '[]'::jsonb) from public.prices),
    'soldOut', (select coalesce(jsonb_agg(id), '[]'::jsonb) from public.variants where stock = 0),
    'photos', (select coalesce(jsonb_object_agg(id, photo_url), '{}'::jsonb)
        from public.products where photo_url is not null),
    'kadunaFee', (select kaduna_fee from public.shop_settings)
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

  if (select count(*) from public.orders
      where phone = v_phone and created_at > now() - interval '1 hour') >= 8
    or (v_hash is not null and (select count(*) from public.orders
      where client_hash = v_hash and created_at > now() - interval '1 hour') >= 20)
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
    total := total + line.price::bigint * line.quantity;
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
        fulfilment, payment, note, address, city_state, country, subtotal, delivery_fee)
      values (private.new_ref(), replace(gen_random_uuid()::text, '-', ''),
        (p ->> 'requestId')::uuid, v_hash, v_name, v_phone, p ->> 'fulfilment',
        case when p ->> 'fulfilment' = 'pickup' and p ->> 'payment' = 'pay-at-pickup'
          then 'pay-at-pickup' else 'bank-transfer' end,
        case when p ->> 'fulfilment' = 'pickup' then trim(coalesce(p ->> 'note', '')) else '' end,
        case when p ->> 'fulfilment' = 'delivery' then trim(p ->> 'address') else '' end,
        case when p ->> 'fulfilment' = 'delivery' then case when v_kaduna then 'Kaduna State' else trim(p ->> 'cityState') end else '' end,
        case when p ->> 'fulfilment' = 'delivery' then case when v_kaduna then 'Nigeria' else trim(p ->> 'country') end else '' end,
        total, v_fee)
      returning * into o;
      exit;
    exception when unique_violation then
      -- Either a double tap (hand back the first order) or a repeated reference.
      select * into o from public.orders where request_id = (p ->> 'requestId')::uuid;
      if o.id is not null then return private.order_json(o); end if;
    end;
  end loop;

  insert into public.order_items (order_id, variant_id, product_id, name, label, unit, unit_price, quantity, sort)
  select o.id, v.id, v.product_id, pr.name, v.label, pr.unit, c.price, w.quantity, w.sort
  from (select e.value ->> 'variantId' as variant_id, sum((e.value ->> 'quantity')::integer) as quantity,
          min(e.ordinality) as sort
        from jsonb_array_elements(p -> 'items') with ordinality e group by 1) w
  join public.variants v on v.id = w.variant_id
  join public.products pr on pr.id = v.product_id
  join public.prices c on c.product_id = v.product_id and c.choice_id = v.choice_id;

  insert into public.activity (who, order_id, what) values ('Website', o.id, 'Order placed');
  return private.order_json(o);
end $$;

create or replace function public.staff_settings(p jsonb default '{}')
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me public.staff := private.require_role(array['owner']);
begin
  return (select jsonb_build_object('bankName', bank_name, 'accountName', account_name,
    'accountNumber', account_number, 'kadunaFee', kaduna_fee) from public.shop_settings);
end $$;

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

-- Who may call what, exactly as in schema.sql.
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

commit;

select kaduna_fee, account_number = '' as waiting_for_bank_details from public.shop_settings;
