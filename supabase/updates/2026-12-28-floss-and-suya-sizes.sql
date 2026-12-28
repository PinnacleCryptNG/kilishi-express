-- Gives beef floss, chicken floss and suya spice their pack sizes.
-- Run once in the Supabase SQL editor on a database made before 28 December 2026.
-- Only adds: the old by-the-kilo rows stay, so past orders keep working.
-- 1kg starts at whatever the kilo price and stock are now. Safe to run again.
begin;

insert into public.prices (product_id, choice_id, label, price, sort)
select product_id, '1kg', '1kg', price, 2 from public.prices
where product_id in ('beef-floss', 'chicken-floss', 'suya-spice') and choice_id = ''
on conflict do nothing;

insert into public.prices (product_id, choice_id, label, price, sort) values
  ('beef-floss', 'small', 'Small', 2500, 0),
  ('beef-floss', '500g', '500g', 20000, 1),
  ('chicken-floss', 'small', 'Small', 3000, 0),
  ('chicken-floss', '500g', '500g', 25000, 1),
  ('suya-spice', 'small', 'Small', 2000, 0)
on conflict do nothing;

insert into public.variants (id, product_id, choice_id, label, stock, sort)
select v.product_id || '|size=1kg', v.product_id, '1kg', '1kg', v.stock, 2 from public.variants v
where v.id in ('beef-floss', 'chicken-floss', 'suya-spice')
on conflict (id) do nothing;

insert into public.variants (id, product_id, choice_id, label, sort)
select c.product_id || '|size=' || c.choice_id, c.product_id, c.choice_id, c.label, c.sort
from public.prices c
where c.product_id in ('beef-floss', 'chicken-floss', 'suya-spice') and c.choice_id in ('small', '500g')
on conflict (id) do nothing;

update public.products set unit = 'pack' where id in ('beef-floss', 'chicken-floss', 'suya-spice');
update public.variants set label = '1kg' where id in ('beef-floss', 'chicken-floss', 'suya-spice');

commit;

select c.product_id, c.label, c.price, v.id as variant, v.stock
from public.prices c left join public.variants v on v.product_id = c.product_id and v.choice_id = c.choice_id
where c.product_id in ('beef-floss', 'chicken-floss', 'suya-spice') and c.choice_id <> ''
order by c.product_id, c.sort;
