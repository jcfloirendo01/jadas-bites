# Jada's Bites

The ordering website for Jada's Bites, a small food business in Cabuyao, Laguna that sells salads, pasta, wraps, sandwiches and snacks.

Live site: https://www.jadasbites.com

Customers build an order, pay by GCash QR, and wait on screen while the owner confirms the payment from an email.

## Stack

- Next.js 15 (App Router) and React 19
- TypeScript
- Supabase (PostgreSQL) for orders
- Nodemailer (Gmail) or Resend for the owner's order email
- GSAP and Lenis for animation and scrolling
- Hosted on Vercel

## How an order works

1. The customer fills the bag and pays with the GCash QR code.
2. They submit the GCash reference number or a photo of the receipt.
3. `POST /api/orders` validates the order, recalculates every price from the menu, saves it as `awaiting_payment`, and emails the owner.
4. The email has a Confirm button whose link carries a one-time secret key for that order.
5. The owner checks GCash, then confirms. The order becomes `paid`.
6. The customer's screen polls `GET /api/orders/status` and shows "Payment confirmed!".

## Design decisions

**Prices are never taken from the browser.** `lib/order.ts` rebuilds each line from `lib/menu.ts`, so a changed price or total in the request has no effect.

**The website can add orders but cannot read them.** Row Level Security allows inserts only. Customer names, phone numbers and addresses cannot be pulled through the site or its public key. The owner sees orders in the Supabase Table Editor and by email.

**Status and confirmation go through narrow SQL functions.** `order_status(id)` returns one status word. `confirm_payment(id, key)` marks one order paid and needs the secret key from the owner's email. A new order can only start as `new` or `awaiting_payment`.

**Confirming takes a second tap.** Some email apps open links in advance, so opening the confirm link alone never confirms a payment.

**The confirm link is built from the site's own address,** not from the incoming request.

**Order spam is limited.** Orders are rate limited per visitor address, text fields have length limits, and receipt uploads must be JPEG images under 3 MB.

**The site is readable by AI agents.** A request with `Accept: text/markdown` gets the homepage as Markdown, and the site serves `llms.txt`, JSON-LD and a sitemap.

## Project layout

| Path | What it holds |
| --- | --- |
| `app/` | Pages and API routes |
| `app/api/orders/` | Create an order, check its status, confirm a payment |
| `components/` | The site, the bag and the overlays |
| `lib/menu.ts` | The menu: names, prices, add-ons |
| `lib/order.ts` | Order pricing |
| `lib/order-store.ts` | Saving an order and emailing the owner |
| `lib/rate-limit.ts` | The order rate limiter |
| `supabase/` | SQL to run in the Supabase SQL editor, in number order |

## Run it locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.local.example` to `.env.local` and fill in your Supabase URL and anon key. The email settings are optional; without them orders still save.

3. In the Supabase SQL editor, run the files in `supabase/` in this order: `schema.sql`, `02-confirm-payments.sql`, `03-text-customer.sql`, `04-tighten-inserts.sql`.

4. Start the dev server:

   ```bash
   npm run dev
   ```

   The site runs at http://localhost:3100.

## Tests

```bash
node --test lib/*.test.ts
```

The tests cover order pricing, the agent-facing Markdown, and the rate limiter.
