-- Jada's Bites order tables. Run once in Supabase: SQL Editor > New query > paste > Run.
-- The website (publishable/anon key) may only ADD customers and orders. It can't read, change or delete them,
-- so nobody can pull customer names, phones or addresses through the site. You see orders in the Table Editor and by email.

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  address text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  customer_address text not null,
  delivery_zone text not null default 'gran_seville',
  payment_method text not null default 'cash',
  notes text,
  items jsonb not null,
  total numeric(10,2) not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

alter table public.customers enable row level security;
alter table public.orders enable row level security;

drop policy if exists "site can add customers" on public.customers;
create policy "site can add customers" on public.customers for insert to anon, authenticated with check (true);

drop policy if exists "site can add orders" on public.orders;
create policy "site can add orders" on public.orders for insert to anon, authenticated with check (true);

grant insert on public.customers, public.orders to anon, authenticated;

-- make the website see the new tables straight away
notify pgrst, 'reload schema';
