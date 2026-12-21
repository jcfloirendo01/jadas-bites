-- Tighter insert rules. Run once in Supabase (SQL Editor > New query > paste > Run), after 03-text-customer.sql.
-- Before: the website's key could add an order with ANY values, including status 'paid'.
-- After: a new order can only start as 'new' or 'awaiting_payment' and can never arrive already paid.
-- Marking an order paid still happens only through confirm_payment(id, key).

drop policy if exists "site can add orders" on public.orders;
create policy "site can add orders" on public.orders
  for insert to anon, authenticated
  with check (status in ('new', 'awaiting_payment') and paid_at is null);

-- The customers table is no longer written by the website, so the website loses the right to add rows to it.
drop policy if exists "site can add customers" on public.customers;
revoke insert on public.customers from anon, authenticated;

notify pgrst, 'reload schema';
