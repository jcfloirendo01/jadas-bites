// The owner's Confirm button (from the order email) lands here. Needs the order id and its secret key.
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";

export const runtime = "nodejs";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: NextRequest) {
  const { id, k } = await req.json().catch(() => ({}));
  if (!UUID.test(String(id)) || !/^[0-9a-f]{48}$/.test(String(k))) {
    return NextResponse.json({ error: "This confirm link isn't valid." }, { status: 400 });
  }
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("confirm_payment", { p_id: id, p_token: k });
  if (error) {
    console.error("Confirm payment error:", error);
    return NextResponse.json({ error: "Couldn't confirm. Please try again." }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "This confirm link isn't valid." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
