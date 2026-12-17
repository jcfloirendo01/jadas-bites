-- Owner-confirmed GCash QR payments. Run once in Supabase (SQL Editor > New query > paste > Run), after schema.sql.
-- The website still can't read orders. It gets exactly two narrow abilities:
--   order_status(id)          -> only the status word of one order, for the customer's waiting screen
--   confirm_payment(id, key)  -> marks one order paid, only with the secret key from the owner's order email

alter table public.orders add column if not exists confirm_token text;
alter table public.orders add column if not exists paid_at timestamptz;

create or replace function public.order_status(p_id uuid)
returns text
language sql
security definer
set search_path = public
stable
as $$
  select status from public.orders where id = p_id;
$$;

create or replace function public.confirm_payment(p_id uuid, p_token text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare n int;
begin
  update public.orders
     set status = 'paid', paid_at = coalesce(paid_at, now())
   where id = p_id
     and confirm_token is not null
     and confirm_token = p_token
     and status in ('awaiting_payment', 'paid');
  get diagnostics n = row_count;
  return n > 0;
end;
$$;

revoke all on function public.order_status(uuid) from public;
revoke all on function public.confirm_payment(uuid, text) from public;
grant execute on function public.order_status(uuid) to anon, authenticated;
grant execute on function public.confirm_payment(uuid, text) to anon, authenticated;

notify pgrst, 'reload schema';
