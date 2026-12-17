import { randomBytes, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";
import { buildOrderItems } from "@/lib/order.ts";
import { saveOrder } from "@/lib/order-store.ts";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { notes } = body;
  const customer_name = String(body.customer_name ?? "").trim();
  const customer_address = String(body.customer_address ?? "").trim();
  const customer_phone = String(body.customer_phone ?? "").replace(/\D/g, "").replace(/^63/, "0");

  if (!customer_name || !customer_address || !Array.isArray(body.items) || !body.items.length) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  if (!/^09\d{9}$/.test(customer_phone)) {
    return NextResponse.json({ error: "Please type an 11-digit mobile number starting with 09." }, { status: 400 });
  }
  // GCash QR is the only way to pay: the customer gives the GCash reference number, which the owner checks in GCash
  if (body.payment_method !== "gcash_qr") {
    return NextResponse.json({ error: "Please pay with GCash QR." }, { status: 400 });
  }
  // proof: the reference number, or a receipt photo (JPEG, shrunk by the bag) that is emailed to the owner
  const ref = String(body.payment_ref ?? "").replace(/\s+/g, "");
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/]+=*)$/.exec(typeof body.payment_receipt === "string" ? body.payment_receipt : "");
  const receipt = m ? Buffer.from(m[1], "base64") : undefined;
  if (receipt && (receipt.length > 3_000_000 || receipt[0] !== 0xff || receipt[1] !== 0xd8)) {
    return NextResponse.json({ error: "Please upload the receipt again as a photo or screenshot." }, { status: 400 });
  }
  if (!receipt && !/^[A-Za-z0-9]{6,20}$/.test(ref)) {
    return NextResponse.json({ error: "Please type the GCash reference number or upload your receipt." }, { status: 400 });
  }
  const payment_method = "gcash";

  const built = buildOrderItems(body.items);
  if ("error" in built) return NextResponse.json({ error: built.error }, { status: 400 });

  const id = randomUUID(), confirm_token = randomBytes(24).toString("hex");
  const qr = { ref: receipt ? "" : ref, receipt, id, confirm_token, confirm_url: `${req.nextUrl.origin}/confirm?id=${id}&k=${confirm_token}` };

  const saved = await saveOrder({
    customer_name,
    customer_phone,
    customer_address,
    // free delivery anywhere in Cabuyao, Laguna for 500 php or more; otherwise Lalamove or similar, the customer pays the rider fee
    delivery_zone: /\b[ck]abuyao\b/i.test(customer_address) && built.total >= 500 ? "cabuyao_free" : "rider_app",
    payment_method,
    notes: [notes, receipt ? "Paid by QR, receipt sent in the order email" : `Paid by GCash QR, ref ${ref}`].filter(Boolean).join(" · "),
    items: built.items,
    total: built.total,
  }, qr);
  if (!saved.ok) return NextResponse.json({ error: saved.error }, { status: 500 });

  // the customer's screen uses the id to wait for the owner's confirmation (never the confirm key)
  return NextResponse.json({ ok: true, id: qr.id }, { status: 201 });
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
