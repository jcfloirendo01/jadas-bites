// PayMongo calls this when a checkout is paid. The request is signed with the webhook secret; anything
// without a valid signature is refused. A paid checkout is saved as an order and emailed, like a cash order.
import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";
import { saveOrder } from "@/lib/order-store.ts";

export const runtime = "nodejs";

// header: "t=<timestamp>,te=<test-mode signature>,li=<live-mode signature>"; signature = HMAC-SHA256(secret, `${t}.${body}`)
function verified(header: string | null, raw: string, secret: string, livemode: boolean) {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=", 2) as [string, string]));
  const sent = livemode ? parts.li : parts.te;
  if (!parts.t || !sent) return false;
  const want = createHmac("sha256", secret).update(`${parts.t}.${raw}`).digest("hex");
  const a = Buffer.from(sent, "hex"), b = Buffer.from(want, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

type Line = { name: string; quantity: number; amount: number };

export async function POST(req: NextRequest) {
  const secret = process.env.PAYMONGO_WEBHOOK_SECRET?.trim();
  if (!secret) return NextResponse.json({ error: "Not set up" }, { status: 503 });

  const raw = await req.text();
  let event: { data?: { attributes?: { type?: string; livemode?: boolean; data?: { id?: string; attributes?: Record<string, unknown> } } } };
  try { event = JSON.parse(raw); } catch { return NextResponse.json({ error: "Bad body" }, { status: 400 }); }
  const ev = event.data?.attributes;
  if (!verified(req.headers.get("paymongo-signature"), raw, secret, !!ev?.livemode)) {
    return NextResponse.json({ error: "Bad signature" }, { status: 401 });
  }
  if (ev?.type !== "checkout_session.payment.paid") return NextResponse.json({ ok: true }); // other events: nothing to do

  const session = ev.data;
  const a = (session?.attributes ?? {}) as { line_items?: Line[]; metadata?: Record<string, string> };
  const m = a.metadata ?? {};
  const lines = a.line_items ?? [];
  if (!session?.id || !lines.length || !m.customer_name) return NextResponse.json({ error: "Missing order details" }, { status: 400 });

  // PayMongo may send the same event more than once: the checkout id goes in the order notes, so skip it if it's already saved
  const ref = `PayMongo ${session.id}`;
  const supabase = await createClient();
  const { data: dup } = await supabase.from("orders").select("id").ilike("notes", `%${ref}%`).limit(1);
  if (dup?.length) return NextResponse.json({ ok: true, duplicate: true });

  const items = lines.map((l) => ({ product_name: l.name, quantity: l.quantity, unit_price: l.amount / 100, subtotal: (l.amount * l.quantity) / 100 }));
  const saved = await saveOrder({
    customer_name: m.customer_name,
    customer_phone: m.customer_phone ?? "",
    customer_address: m.customer_address ?? "",
    delivery_zone: m.delivery_zone || "gran_seville",
    payment_method: "online",
    notes: [m.notes, `Paid online (${ref})`].filter(Boolean).join(" · "),
    items,
    total: items.reduce((s, i) => s + i.subtotal, 0),
  });
  // a failure answers 500 so PayMongo retries later
  if (!saved.ok) return NextResponse.json({ error: saved.error }, { status: 500 });
  return NextResponse.json({ ok: true });
}
