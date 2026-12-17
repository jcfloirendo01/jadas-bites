// The customer's waiting screen asks here whether the owner has confirmed their GCash payment.
// Returns only the status word of that one order.
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";

export const runtime = "nodejs";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (!UUID.test(id)) return NextResponse.json({ error: "Bad order id" }, { status: 400 });
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("order_status", { p_id: id });
  if (error) {
    console.error("Order status error:", error);
    return NextResponse.json({ error: "Couldn't check the order" }, { status: 500 });
  }
  return NextResponse.json({ status: data ?? null }, { headers: { "Cache-Control": "no-store" } });
}
