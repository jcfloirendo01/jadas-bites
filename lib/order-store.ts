// Saving an order and emailing the owner.
import nodemailer from "nodemailer";
import { createClient } from "@/lib/supabase-server";
import type { OrderItem } from "./order.ts";

const DEFAULT_ORDER_EMAILS = "jadasbites.support@gmail.com";
const DEFAULT_FROM_EMAIL = "Jada's Bites <onboarding@resend.dev>";

function getOrderEmailRecipients() {
  return (process.env.RESEND_ORDER_TO_EMAILS ?? DEFAULT_ORDER_EMAILS)
    .split(",")
    .map((email) => email.trim())
    .filter(Boolean);
}

function getOrderEmailSender() {
  return process.env.EMAIL_FROM?.trim() || process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
}

function getGmailCredentials() {
  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");

  if (!user || !pass) return null;
  return { user, pass };
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function sendEmailAlert(order: {
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  notes?: string | null;
  items: { product_name: string; quantity: number; unit_price?: number; subtotal?: number }[];
  total: number;
  delivery_zone: string;
  payment_method: string;
  payment_ref?: string;
  receipt?: Buffer;
  confirm_url?: string;
}) {
  const recipients = getOrderEmailRecipients();

  if (recipients.length === 0) return;

  const itemRows = order.items
    .map((item) => {
      const lineTotal = item.subtotal ?? (item.unit_price ? item.unit_price * item.quantity : undefined);

      return `
        <tr>
          <td style="padding: 14px 0; border-bottom: 1px solid #e4ecd8;">
            <div style="font-weight: 700; color: #24351f; font-size: 15px;">${escapeHtml(item.product_name)}</div>
            <div style="color: #6b7b63; font-size: 13px; margin-top: 3px;">Made to order</div>
          </td>
          <td align="center" style="padding: 14px 10px; border-bottom: 1px solid #e4ecd8; color: #24351f; font-size: 15px; font-weight: 700;">
            ${item.quantity}x
          </td>
          <td align="right" style="padding: 14px 0; border-bottom: 1px solid #e4ecd8; color: #24351f; font-size: 15px; font-weight: 700;">
            ${lineTotal === undefined ? "" : `PHP ${lineTotal}`}
          </td>
        </tr>
      `;
    })
    .join("");

  const itemText = order.items.map((item) => `- ${item.quantity}x ${item.product_name}`).join("\n");
  const zone = order.delivery_zone === "cabuyao_free" ? "Cabuyao, Laguna: FREE delivery (500 php+)" : order.delivery_zone === "rider_app" ? "Rider app (customer pays fee)" : order.delivery_zone === "gran_seville" ? "Gran Seville" : order.delivery_zone;
  const pay = order.receipt ? "QR, receipt attached: check it in GCash or your bank, then confirm" : order.payment_ref ? `GCash QR, ref ${order.payment_ref}: check it in GCash, then confirm` : order.payment_method === "gcash" ? "GCash" : "Cash";
  const subject = `New Order - ${order.customer_name}`;
  const notes = order.notes?.trim();
  const text = [
    "New Order on Jada's Bites",
    "",
    `Customer: ${order.customer_name}`,
    `Phone: ${order.customer_phone}`,
    `Address: ${order.customer_address}`,
    `Zone: ${zone}`,
    `Payment: ${pay}`,
    "",
    "Items:",
    itemText,
    "",
    `Total: PHP ${order.total}`,
    order.confirm_url ? `Confirm the payment (only after you see it in GCash): ${order.confirm_url}` : "",
    notes ? `Notes: ${notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  const html = `
    <!doctype html>
    <html>
      <body style="margin: 0; padding: 0; background: #f4f7ef; font-family: Arial, Helvetica, sans-serif; color: #24351f;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background: #f4f7ef; padding: 28px 12px;">
          <tr>
            <td align="center">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 620px; background: #ffffff; border-radius: 18px; overflow: hidden; border: 1px solid #dfe8d4;">
                <tr>
                  <td style="background: #2f5d34; padding: 28px 30px;">
                    <div style="color: #d9f0cb; font-size: 13px; font-weight: 700; letter-spacing: 1.6px; text-transform: uppercase;">Jada's Bites</div>
                    <h1 style="margin: 8px 0 0; color: #ffffff; font-size: 28px; line-height: 1.2; font-weight: 800;">New order received</h1>
                    <p style="margin: 10px 0 0; color: #edf8e6; font-size: 15px; line-height: 1.6;">A customer just placed an order. Details are ready for confirmation.</p>
                  </td>
                </tr>

                <tr>
                  <td style="padding: 26px 30px 12px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="background: #f6faef; border: 1px solid #dfe8d4; border-radius: 14px; padding: 18px;">
                          <div style="color: #6b7b63; font-size: 12px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase;">Customer</div>
                          <div style="margin-top: 8px; color: #24351f; font-size: 21px; font-weight: 800;">${escapeHtml(order.customer_name)}</div>
                          <div style="margin-top: 6px; color: #3f5439; font-size: 15px;">${escapeHtml(order.customer_phone)}</div>
                          <div style="margin-top: 10px; color: #52664b; font-size: 14px; line-height: 1.5;">${escapeHtml(order.customer_address)}</div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <tr>
                  <td style="padding: 12px 30px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td width="50%" style="padding-right: 6px;">
                          <div style="background: #fffaf1; border: 1px solid #efe0bd; border-radius: 14px; padding: 16px;">
                            <div style="color: #8a6a26; font-size: 12px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase;">Payment</div>
                            <div style="margin-top: 7px; color: #2d3326; font-size: 18px; font-weight: 800;">${pay}</div>
                          </div>
                        </td>
                        <td width="50%" style="padding-left: 6px;">
                          <div style="background: #f3f8ff; border: 1px solid #d7e5f4; border-radius: 14px; padding: 16px;">
                            <div style="color: #4f6d8b; font-size: 12px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase;">Delivery zone</div>
                            <div style="margin-top: 7px; color: #2d3326; font-size: 18px; font-weight: 800;">${escapeHtml(zone)}</div>
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <tr>
                  <td style="padding: 14px 30px 0;">
                    <h2 style="margin: 0 0 10px; color: #24351f; font-size: 18px; line-height: 1.3;">Order Summary</h2>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse: collapse;">
                      <tr>
                        <th align="left" style="padding: 0 0 8px; color: #7b8a73; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Item</th>
                        <th align="center" style="padding: 0 10px 8px; color: #7b8a73; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Qty</th>
                        <th align="right" style="padding: 0 0 8px; color: #7b8a73; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Amount</th>
                      </tr>
                      ${itemRows}
                    </table>
                  </td>
                </tr>

                <tr>
                  <td style="padding: 18px 30px 26px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background: #2f5d34; border-radius: 14px;">
                      <tr>
                        <td style="padding: 18px 20px; color: #d9f0cb; font-size: 14px; font-weight: 700;">Total</td>
                        <td align="right" style="padding: 18px 20px; color: #ffffff; font-size: 26px; font-weight: 900;">PHP ${order.total}</td>
                      </tr>
                    </table>
                    ${
                      order.confirm_url
                        ? `<div style="margin-top: 16px; background: #fffaf1; border: 1px solid #efe0bd; border-radius: 14px; padding: 16px; text-align: center;">
                            <div style="color: #4b432f; font-size: 14px; line-height: 1.6;">${order.receipt ? `Open the attached receipt, then look for <b>PHP ${order.total}</b> in GCash.` : `Open GCash and look for <b>PHP ${order.total}</b> with ref <b>${escapeHtml(order.payment_ref ?? "")}</b>.`} Only when you see it:</div>
                            <a href="${escapeHtml(order.confirm_url)}" style="display: inline-block; margin-top: 12px; background: #2f5d34; color: #ffffff; text-decoration: none; font-weight: 800; font-size: 15px; padding: 12px 22px; border-radius: 999px;">Confirm payment</a>
                          </div>`
                        : ""
                    }
                    ${
                      notes
                        ? `<div style="margin-top: 16px; background: #f7f1e6; border: 1px solid #ead9bc; border-radius: 14px; padding: 16px;">
                            <div style="color: #8a6a26; font-size: 12px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase;">Customer notes</div>
                            <div style="margin-top: 8px; color: #4b432f; font-size: 14px; line-height: 1.6;">${escapeHtml(notes)}</div>
                          </div>`
                        : ""
                    }
                  </td>
                </tr>

                <tr>
                  <td style="padding: 18px 30px; background: #edf4e7; color: #6b7b63; font-size: 12px; line-height: 1.6; text-align: center;">
                    This notification was sent automatically from Jada's Bites order form.
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;

  const gmail = getGmailCredentials();
  if (gmail) {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: gmail,
    });

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM?.trim() || { name: "Jada's Bites", address: gmail.user },
      to: recipients,
      subject,
      text,
      html,
      attachments: order.receipt ? [{ filename: "receipt.jpg", content: order.receipt, contentType: "image/jpeg" }] : undefined,
    });
    console.log("Order email sent:", info.accepted);
    return;
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      from: getOrderEmailSender(),
      to: recipients,
      subject,
      text,
      html,
      attachments: order.receipt ? [{ filename: "receipt.jpg", content: order.receipt.toString("base64") }] : undefined,
    }),
  });

  if (!res.ok) console.error("Email send error:", res.status, await res.text());
}

export type NewOrder = {
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  delivery_zone: string;
  payment_method: string;
  notes: string | null;
  items: OrderItem[];
  total: number;
};

// saves the customer (by phone) and the order, then emails the owner; an email failure doesn't fail the order
// QR orders get their own id and a secret confirm key: the key goes only into the owner's email, as the Confirm link
export type QrPayment = { ref: string; receipt?: Buffer; id: string; confirm_token: string; confirm_url: string };

export async function saveOrder(order: NewOrder, qr?: QrPayment): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createClient();

  const { data: existing } = await supabase.from("customers").select("id").eq("phone", order.customer_phone).maybeSingle();
  let customer_id: string | null = existing?.id ?? null;
  if (!customer_id) {
    const { data: newCustomer } = await supabase
      .from("customers")
      .insert({ name: order.customer_name, phone: order.customer_phone, address: order.customer_address })
      .select("id")
      .single();
    customer_id = newCustomer?.id ?? null;
  }

  const extra = qr ? { id: qr.id, confirm_token: qr.confirm_token, status: "awaiting_payment" } : { status: "new" };
  const { error } = await supabase.from("orders").insert({ customer_id, ...order, ...extra });
  if (error) {
    console.error("Order insert error:", error);
    return { ok: false, error: "Failed to save order" };
  }

  try {
    await sendEmailAlert({ ...order, payment_ref: qr?.ref, receipt: qr?.receipt, confirm_url: qr?.confirm_url });
  } catch (e) {
    console.error("Email send error:", e);
  }
  return { ok: true };
}
