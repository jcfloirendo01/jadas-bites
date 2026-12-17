import { randomBytes, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";
import { buildOrderItems } from "@/lib/order.ts";
import { saveOrder } from "@/lib/order-store.ts";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { customer_name, customer_phone, customer_address, delivery_zone, notes } = body;

  if (!customer_name || !customer_phone || !customer_address || !Array.isArray(body.items) || !body.items.length) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  // paid by scanning the GCash QR: the customer gives the GCash reference number, which the owner checks in GCash
  const paidByQr = body.payment_method === "gcash_qr";
  const ref = String(body.payment_ref ?? "").replace(/\s+/g, "");
  if (paidByQr && !/^[A-Za-z0-9]{6,20}$/.test(ref)) {
    return NextResponse.json({ error: "Please type the GCash reference number from your receipt." }, { status: 400 });
  }
  const payment_method = paidByQr || body.payment_method === "gcash" ? "gcash" : "cash";

  const built = buildOrderItems(body.items);
  if ("error" in built) return NextResponse.json({ error: built.error }, { status: 400 });

  const qr = paidByQr
    ? (() => {
        const id = randomUUID(), confirm_token = randomBytes(24).toString("hex");
        return { ref, id, confirm_token, confirm_url: `${req.nextUrl.origin}/confirm?id=${id}&k=${confirm_token}` };
      })()
    : undefined;

  const saved = await saveOrder({
    customer_name,
    customer_phone,
    customer_address,
    delivery_zone: delivery_zone ?? "gran_seville",
    payment_method,
    notes: paidByQr ? [notes, `Paid by GCash QR, ref ${ref}`].filter(Boolean).join(" · ") : notes ?? null,
    items: built.items,
    total: built.total,
  }, qr);
  if (!saved.ok) return NextResponse.json({ error: saved.error }, { status: 500 });

  // the customer's screen uses the id to wait for the owner's confirmation (never the confirm key)
  return NextResponse.json({ ok: true, id: qr?.id }, { status: 201 });
}

export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
