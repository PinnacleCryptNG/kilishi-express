-- Lets an owner delete a cancelled, unpaid order from the dashboard.
-- For a shop that is already set up. Paste into the Supabase SQL editor and run
-- it before the matching site version goes live. Safe to run twice. It only adds
-- one function: nothing is deleted by running it.
begin;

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

revoke all on function public.staff_delete_order(jsonb) from public, anon, authenticated, service_role;
grant execute on function public.staff_delete_order(jsonb) to authenticated;

commit;

select has_function_privilege('authenticated', 'public.staff_delete_order(jsonb)', 'execute') as ready,
  has_function_privilege('anon', 'public.staff_delete_order(jsonb)', 'execute') as open_to_visitors;
