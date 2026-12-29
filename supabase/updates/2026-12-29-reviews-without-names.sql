-- Lets a review go up without the customer's name.
-- Run once in the Supabase SQL editor, before publishing the site. Safe to run again.

alter table public.reviews alter column name set default '';
alter table public.reviews drop constraint if exists reviews_name_check;
alter table public.reviews add constraint reviews_name_check check (length(name) <= 60);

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
