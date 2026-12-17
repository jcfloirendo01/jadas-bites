-- "Text the customer" after confirming a payment. Run once in Supabase (SQL Editor > New query > paste > Run),
-- after 02-confirm-payments.sql.
-- The website still can't read orders. It gets one more narrow ability:
--   order_contact(id, key) -> first name, mobile number and total of ONE paid order,
--                             only with the secret key from the owner's order email

create or replace function public.order_contact(p_id uuid, p_token text)
returns table (customer_name text, customer_phone text, total numeric)
language sql
security definer
set search_path = public
stable
as $$
  select o.customer_name, o.customer_phone, o.total
    from public.orders o
   where o.id = p_id
     and o.confirm_token is not null
     and o.confirm_token = p_token
     and o.status = 'paid';
$$;

revoke all on function public.order_contact(uuid, text) from public;
grant execute on function public.order_contact(uuid, text) to anon, authenticated;

notify pgrst, 'reload schema';
