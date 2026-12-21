// The owner's "New Order" email, in Jada's Bites' own look: lime, forest green and cream, Barlow Condensed headings.
// Email apps that can't load web fonts (Gmail) fall back to Arial Narrow / Arial.

export type OrderEmail = {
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
};

export const SITE = "https://www.jadasbites.com";
const C = { lime: "#b6fe00", forest: "#013900", cream: "#fbf6e8", yellow: "#ffdc13", kraft: "#c4955a", kraftInk: "#6b3d05", line: "#cfd8c4" };
const DISPLAY = "'Barlow Condensed','Arial Narrow',Arial,sans-serif";
const BODY = "'Inter Tight',Arial,Helvetica,sans-serif";

function esc(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}
const peso = (n: number) => `₱${n.toLocaleString("en-PH")}`;
// fixed headings are pictures in the real fonts (see app/email-art); alt text shows if images are blocked
const art = (site: string, file: string, alt: string, w: number, h: number) =>
  `<img src="${site}/email-art/${file}.png" width="${w}" height="${h}" alt="${alt}" style="display:block;width:${w}px;max-width:100%;height:auto;border:0;font-family:${DISPLAY};font-size:${Math.round(h * 0.8)}px;font-weight:900;color:inherit;">`;
const label = (t: string, color: string = C.kraftInk) =>
  `<div style="font-family:${BODY};font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:${color};">${t}</div>`;

export function orderEmail(order: OrderEmail) {
  const site = order.confirm_url ? new URL(order.confirm_url).origin : SITE;
  const zone = order.delivery_zone === "cabuyao_free" ? "Cabuyao, Laguna: FREE delivery (500 php+)" : order.delivery_zone === "rider_app" ? "Rider app (customer pays fee)" : order.delivery_zone === "gran_seville" ? "Gran Seville" : order.delivery_zone;
  const pay = order.receipt ? "QR, receipt attached: check it in GCash or your bank, then confirm" : order.payment_ref ? `GCash QR, ref ${order.payment_ref}: check it in GCash, then confirm` : order.payment_method === "gcash" ? "GCash" : "Cash";
  const payShort = order.receipt ? "QR · receipt attached" : order.payment_ref ? `GCash QR · ref ${order.payment_ref}` : order.payment_method === "gcash" ? "GCash" : "Cash";
  const placed = new Date().toLocaleString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" });
  const notes = order.notes?.trim();
  const tel = order.customer_phone.replace(/^0/, "+63");
  const subject = `New Order - ${order.customer_name}`;

  const text = [
    "New Order on Jada's Bites",
    `Placed: ${placed}`,
    "",
    `Customer: ${order.customer_name}`,
    `Phone: ${order.customer_phone}`,
    `Address: ${order.customer_address}`,
    `Zone: ${zone}`,
    `Payment: ${pay}`,
    "",
    "Items:",
    order.items.map((item) => `- ${item.quantity}x ${item.product_name}`).join("\n"),
    "",
    `Total: PHP ${order.total}`,
    order.confirm_url ? `Confirm the payment (only after you see it in GCash): ${order.confirm_url}` : "",
    notes ? `Notes: ${notes}` : "",
  ].filter(Boolean).join("\n");

  const itemRows = order.items.map((item) => {
    const lineTotal = item.subtotal ?? (item.unit_price ? item.unit_price * item.quantity : undefined);
    return `
      <tr>
        <td style="padding:12px 0;border-bottom:2px dashed ${C.line};font-family:${BODY};font-size:15px;font-weight:700;color:${C.forest};">${esc(item.product_name)}</td>
        <td align="center" style="padding:12px 8px;border-bottom:2px dashed ${C.line};font-family:${DISPLAY};font-size:18px;font-weight:800;color:${C.forest};white-space:nowrap;">${item.quantity}×</td>
        <td align="right" style="padding:12px 0;border-bottom:2px dashed ${C.line};font-family:${DISPLAY};font-size:18px;font-weight:800;color:${C.forest};white-space:nowrap;">${lineTotal === undefined ? "" : peso(lineTotal)}</td>
      </tr>`;
  }).join("");

  const confirm = order.confirm_url ? `
    <tr><td style="padding:0 28px 22px;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:2px dashed ${C.forest};border-radius:18px;background:#ffffff;">
        <tr><td align="center" style="padding:20px 18px;">
          ${label("Check the payment", C.forest)}
          <div style="margin-top:8px;font-family:${BODY};font-size:14px;line-height:1.6;color:${C.forest};">
            ${order.receipt ? `Open the attached receipt, then look for <b>${peso(order.total)}</b> in GCash.` : `Open GCash and look for <b>${peso(order.total)}</b> with ref <b>${esc(order.payment_ref ?? "")}</b>.`} Only when you see it:
          </div>
          <a href="${esc(order.confirm_url)}" style="display:inline-block;margin-top:14px;background:${C.forest};color:${C.lime};text-decoration:none;border-radius:999px;">${art(site, "confirm", "CONFIRM PAYMENT", 230, 48)}</a>
        </td></tr>
      </table>
    </td></tr>` : "";

  const notesBlock = notes ? `
    <tr><td style="padding:0 28px 22px;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3e6d2;border-radius:18px;">
        <tr><td style="padding:16px 18px;">
          ${label("Customer notes")}
          <div style="margin-top:6px;font-family:${BODY};font-size:14px;line-height:1.6;color:${C.kraftInk};">${esc(notes)}</div>
        </td></tr>
      </table>
    </td></tr>` : "";

  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;700&display=swap" rel="stylesheet">
</head>
<body style="margin:0;padding:0;background:${C.lime};">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${C.lime};">
<tr><td align="center" style="padding:28px 12px;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:${C.cream};border:3px solid ${C.forest};border-radius:28px;overflow:hidden;">

    <tr><td style="background:${C.forest};padding:24px 28px;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
        <td width="64" valign="middle" style="padding-right:16px;">
          <img src="${site}/assets/logo-badge.png" width="56" alt="Jada's Bites" style="display:block;width:56px;height:auto;border:0;">
        </td>
        <td valign="middle">
          ${label("Jada's Bites", C.lime)}
          <div style="margin-top:4px;color:${C.lime};">${art(site, "new-order", "NEW ORDER!", 300, 48)}</div>
          <div style="margin-top:6px;font-family:${BODY};font-size:13px;color:${C.cream};">${esc(placed)}</div>
        </td>
      </tr></table>
    </td></tr>

    ${order.confirm_url ? `<tr><td style="padding:18px 28px 0;">
      <span style="display:inline-block;background:${C.yellow};color:${C.forest};font-family:${BODY};font-size:12px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;padding:7px 14px;border-radius:999px;">● Waiting for your payment check</span>
    </td></tr>` : ""}

    <tr><td style="padding:18px 28px 6px;">
      ${label("Deliver to")}
      <div style="margin-top:4px;font-family:${DISPLAY};font-size:30px;line-height:1.1;font-weight:900;text-transform:uppercase;color:${C.forest};">${esc(order.customer_name)}</div>
      <div style="margin-top:6px;font-family:${BODY};font-size:15px;font-weight:700;"><a href="tel:${esc(tel)}" style="color:${C.forest};text-decoration:underline;">${esc(order.customer_phone)}</a></div>
      <div style="margin-top:6px;font-family:${BODY};font-size:14px;line-height:1.5;color:${C.forest};">${esc(order.customer_address)}</div>
    </td></tr>

    <tr><td style="padding:14px 28px 6px;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
        <td width="50%" valign="top" style="padding-right:6px;">
          <div style="background:#ffffff;border:2px solid ${C.forest};border-radius:16px;padding:14px;">
            ${label("Payment")}
            <div style="margin-top:6px;font-family:${BODY};font-size:15px;font-weight:700;line-height:1.35;color:${C.forest};">${esc(payShort)}</div>
          </div>
        </td>
        <td width="50%" valign="top" style="padding-left:6px;">
          <div style="background:#ffffff;border:2px solid ${C.forest};border-radius:16px;padding:14px;">
            ${label("Delivery")}
            <div style="margin-top:6px;font-family:${BODY};font-size:15px;font-weight:700;line-height:1.35;color:${C.forest};">${esc(zone)}</div>
          </div>
        </td>
      </tr></table>
    </td></tr>

    <tr><td style="padding:18px 28px 0;">
      <div style="color:${C.forest};">${art(site, "the-order", "THE ORDER", 200, 30)}</div>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin-top:4px;">${itemRows}</table>
    </td></tr>

    <tr><td style="padding:18px 28px 22px;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${C.forest};border-radius:18px;"><tr>
        <td style="padding:16px 20px;color:${C.cream};">${art(site, "total", "TOTAL", 100, 26)}</td>
        <td align="right" style="padding:16px 20px;font-family:${DISPLAY};font-size:36px;font-weight:900;color:${C.lime};">${peso(order.total)}</td>
      </tr></table>
    </td></tr>

    ${confirm}
    ${notesBlock}

    <tr><td align="center" style="padding:18px 28px 24px;border-top:2px dashed ${C.line};">
      <div style="color:${C.forest};">${art(site, "sign-off", "Stay green, stay fed.", 300, 34).replace("display:block;", "display:block;margin:0 auto;")}</div>
      <div style="margin-top:6px;font-family:${BODY};font-size:12px;color:${C.forest};opacity:.7;">Sent automatically from the Jada's Bites order form.</div>
    </td></tr>

  </table>
</td></tr>
</table>
</body>
</html>`;

  return { subject, text, html };
}
