import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";
import { buildOrderItems } from "@/lib/order.ts";
import { saveOrder } from "@/lib/order-store.ts";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { customer_name, customer_phone, customer_address, delivery_zone, notes, payment_method } = body;

  if (!customer_name || !customer_phone || !customer_address || !Array.isArray(body.items) || !body.items.length) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  // online payments go through /api/checkout and are saved only once PayMongo confirms them
  if (payment_method === "online") return NextResponse.json({ error: "Online payments use /api/checkout" }, { status: 400 });

  const built = buildOrderItems(body.items);
  if ("error" in built) return NextResponse.json({ error: built.error }, { status: 400 });

  const saved = await saveOrder({
    customer_name,
    customer_phone,
    customer_address,
    delivery_zone: delivery_zone ?? "gran_seville",
    payment_method: payment_method ?? "cash",
    notes: notes ?? null,
    items: built.items,
    total: built.total,
  });
  if (!saved.ok) return NextResponse.json({ error: saved.error }, { status: 500 });

  return NextResponse.json({ ok: true }, { status: 201 });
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
