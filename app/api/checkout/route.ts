// Starts an online payment: prices the bag on the server, then opens a PayMongo checkout page
// (GCash, Maya or card). The order itself is saved only when PayMongo confirms the payment (see ../paymongo/webhook).
import { NextRequest, NextResponse } from "next/server";
import { buildOrderItems, toCentavos } from "@/lib/order.ts";

export const runtime = "nodejs";

// PayMongo metadata values must be short strings
const short = (v: unknown, n = 480) => String(v ?? "").trim().slice(0, n);

export async function POST(req: NextRequest) {
  const key = process.env.PAYMONGO_SECRET_KEY?.trim();
  if (!key) {
    return NextResponse.json({ error: "Online payment isn't available yet. Please choose cash or GCash on delivery." }, { status: 503 });
  }

  const body = await req.json().catch(() => ({}));
  const { customer_name, customer_phone, customer_address, delivery_zone, notes } = body;
  if (!customer_name || !customer_phone || !customer_address) {
    return NextResponse.json({ error: "Please fill in your name, phone and address." }, { status: 400 });
  }
  const built = buildOrderItems(body.items);
  if ("error" in built) return NextResponse.json({ error: built.error }, { status: 400 });

  const origin = req.nextUrl.origin;
  const res = await fetch("https://api.paymongo.com/v1/checkout_sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Basic ${Buffer.from(`${key}:`).toString("base64")}` },
    body: JSON.stringify({
      data: {
        attributes: {
          line_items: built.items.map((i) => ({ name: i.product_name.slice(0, 250), quantity: i.quantity, amount: toCentavos(i.unit_price), currency: "PHP" })),
          payment_method_types: ["gcash", "paymaya", "card"],
          description: "Jada's Bites order",
          show_line_items: true,
          send_email_receipt: false,
          success_url: `${origin}/?paid=1`,
          cancel_url: `${origin}/?pay=cancelled`,
          billing: { name: short(customer_name, 100), phone: short(customer_phone, 30) },
          metadata: {
            customer_name: short(customer_name, 100),
            customer_phone: short(customer_phone, 30),
            customer_address: short(customer_address),
            delivery_zone: short(delivery_zone || "gran_seville", 30),
            notes: short(notes),
          },
        },
      },
    }),
  });

  const json = await res.json().catch(() => null);
  const url: string | undefined = json?.data?.attributes?.checkout_url;
  if (!res.ok || !url) {
    console.error("PayMongo checkout error:", res.status, JSON.stringify(json?.errors ?? json));
    return NextResponse.json({ error: "Couldn't open the payment page. Please try again or choose cash on delivery." }, { status: 502 });
  }
  return NextResponse.json({ checkout_url: url });
}
