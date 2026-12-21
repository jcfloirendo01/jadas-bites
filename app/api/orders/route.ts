import { randomBytes, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { buildOrderItems } from "@/lib/order.ts";
import { SITE } from "@/lib/order-email.ts";
import { saveOrder } from "@/lib/order-store.ts";
import { clientIp, createRateLimiter } from "@/lib/rate-limit.ts";

export const runtime = "nodejs";

// at most 8 orders per visitor address every 10 minutes (phones on mobile data can share an address, so not too strict)
const allowOrder = createRateLimiter(8, 10 * 60 * 1000);

// The Confirm link in the owner's email carries the secret key, so it must always point at the real site.
// It is never built from the request's own address, which the sender of the request controls.
function siteOrigin(req: NextRequest) {
  return process.env.SITE_URL?.trim().replace(/\/+$/, "") || (process.env.NODE_ENV === "production" ? SITE : req.nextUrl.origin);
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 500) : "";
  const customer_name = String(body.customer_name ?? "").trim();
  const customer_address = String(body.customer_address ?? "").trim();
  const customer_phone = String(body.customer_phone ?? "").replace(/\D/g, "").replace(/^63/, "0");

  if (!customer_name || !customer_address || !Array.isArray(body.items) || !body.items.length) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  if (customer_name.length > 80 || customer_address.length > 300 || body.items.length > 40) {
    return NextResponse.json({ error: "Please shorten your name or address and try again." }, { status: 400 });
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

  // counted only for orders that passed every check above: these are the ones that write a row and send an email
  if (!allowOrder(clientIp(req.headers))) {
    return NextResponse.json({ error: "Too many orders in a short time. Please wait a few minutes and try again." }, { status: 429 });
  }

  const id = randomUUID(), confirm_token = randomBytes(24).toString("hex");
  const qr = { ref: receipt ? "" : ref, receipt, id, confirm_token, confirm_url: `${siteOrigin(req)}/confirm?id=${id}&k=${confirm_token}` };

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
