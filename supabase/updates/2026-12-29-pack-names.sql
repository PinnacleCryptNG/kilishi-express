-- Gives the ten-pack and the unbranded dozen the names used in the shop.
-- Run once in the Supabase SQL editor. Prices, stock and past orders don't change.
update public.products set name = '10-in-1 Kilishi' where id = 'bundle-spicy-10';
update public.products set name = 'Unbranded Kilishi' where id = 'unbranded-dozen';

select p.id, p.name, c.price from public.products p join public.prices c on c.product_id = p.id
where p.id in ('bundle-spicy-10', 'unbranded-dozen');
