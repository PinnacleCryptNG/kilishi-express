-- Adds customer reviews and gives the two 10-in-1 bags clear names.
-- Run once in the Supabase SQL editor, before publishing the site. Safe to run again.
-- Prices, stock and past orders don't change.

update public.products set name = '10-in-1 Spicy Kilishi' where id = 'bundle-spicy-10';
update public.products set name = '10-in-1 Honey or Tiger Nut Kilishi' where id = 'bundle-other-10';
update public.variants set label = 'Tiger nut' where id = 'bundle-other-10|flavor=tigernut';

-- What customers said, in their own words. Only "shown" ones reach the shop.
create table if not exists public.reviews (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (length(name) between 2 and 60),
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

create or replace function public.shop_reviews(p jsonb default '{}')
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'name', r.name, 'place', r.place, 'words', r.words,
    'source', r.source, 'productId', r.product_id, 'photo', r.photo_url) order by r.created_at desc), '[]'::jsonb)
  from (select * from public.reviews where shown order by created_at desc limit 12) r
$$;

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
    values (v_id, trim(p ->> 'name'), trim(coalesce(p ->> 'place', '')), trim(p ->> 'words'), p ->> 'source',
      nullif(p ->> 'productId', ''), p ->> 'photo', coalesce((p ->> 'shown')::boolean, false))
  on conflict (id) do update set name = excluded.name, place = excluded.place, words = excluded.words,
    source = excluded.source, product_id = excluded.product_id, photo_url = excluded.photo_url, shown = excluded.shown;
  insert into public.activity (who, what) values (me.name, 'Review saved from ' || trim(p ->> 'name'));
  return '{"ok": true}';
end $$;

create or replace function public.staff_delete_review(p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  me public.staff := private.require_role(array['owner', 'manager']);
  v_name text;
begin
  delete from public.reviews where id = (p ->> 'id')::uuid returning name into v_name;
  if v_name is not null then
    insert into public.activity (who, what) values (me.name, 'Review deleted from ' || v_name);
  end if;
  return '{"ok": true}';
end $$;

revoke all on function public.shop_reviews(jsonb) from public, anon, authenticated, service_role;
grant execute on function public.shop_reviews(jsonb) to service_role;
revoke all on function public.staff_reviews(jsonb) from public, anon, authenticated, service_role;
grant execute on function public.staff_reviews(jsonb) to authenticated;
revoke all on function public.staff_save_review(jsonb) from public, anon, authenticated, service_role;
grant execute on function public.staff_save_review(jsonb) to authenticated;
revoke all on function public.staff_delete_review(jsonb) from public, anon, authenticated, service_role;
grant execute on function public.staff_delete_review(jsonb) to authenticated;

select p.id, p.name, c.price, (select count(*) from public.reviews) as reviews
from public.products p join public.prices c on c.product_id = p.id
where p.id in ('bundle-spicy-10', 'bundle-other-10');
