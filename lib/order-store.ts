// Saving an order and emailing the owner.
import nodemailer from "nodemailer";
import { createClient } from "@/lib/supabase-server";
import type { OrderItem } from "./order.ts";
import { orderEmail, type OrderEmail } from "./order-email.ts";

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

export async function sendEmailAlert(order: OrderEmail) {
  const recipients = getOrderEmailRecipients();
  if (recipients.length === 0) return;
  const { subject, text, html } = orderEmail(order);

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

// saves the order, then emails the owner; an email failure doesn't fail the order
// QR orders get their own id and a secret confirm key: the key goes only into the owner's email, as the Confirm link
export type QrPayment = { ref: string; receipt?: Buffer; id: string; confirm_token: string; confirm_url: string };

export async function saveOrder(order: NewOrder, qr?: QrPayment): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createClient();

  // each order keeps the customer's name, phone and address; repeat buyers show up by phone in the orders table
  const extra = qr ? { id: qr.id, confirm_token: qr.confirm_token, status: "awaiting_payment" } : { status: "new" };
  const { error } = await supabase.from("orders").insert({ ...order, ...extra });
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
