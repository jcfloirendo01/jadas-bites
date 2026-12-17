// Order pricing, shared by cash orders and online (PayMongo) payments.
// Never trust prices from the browser: every line is rebuilt from the menu here.
import { CATEGORIES, MENU } from "./menu.ts";

export type InItem = { product_id: string; quantity: number; option?: string | null; add_ons?: string[] };
export type OrderItem = { product_id: string; product_name: string; quantity: number; unit_price: number; subtotal: number };

export function buildOrderItems(raw: unknown): { items: OrderItem[]; total: number } | { error: string } {
  if (!Array.isArray(raw) || raw.length === 0) return { error: "Your bag is empty." };
  const items: OrderItem[] = [];
  for (const r of raw as InItem[]) {
    const menuItem = MENU.find((m) => m.id === r?.product_id);
    const cat = menuItem && CATEGORIES.find((c) => c.id === menuItem.category);
    const qty = Math.floor(Number(r?.quantity));
    if (!menuItem || !cat || !(qty > 0 && qty <= 50)) {
      return { error: "One of the items is no longer on the menu. Please refresh." };
    }
    const option = cat.options?.choices.find((c) => c.id === r.option) ?? cat.options?.choices[0];
    const addOns = cat.addOns.filter((a) => (r.add_ons ?? []).includes(a.id));
    const unit_price = menuItem.price + (option?.price ?? 0) + addOns.reduce((s, a) => s + a.price, 0);
    const label = [menuItem.name, option ? `(${option.name})` : "", addOns.length ? `+ ${addOns.map((a) => a.name).join(", ")}` : ""].filter(Boolean).join(" ");
    items.push({ product_id: menuItem.id, product_name: label, quantity: qty, unit_price, subtotal: unit_price * qty });
  }
  return { items, total: items.reduce((s, i) => s + i.subtotal, 0) };
}

// PayMongo takes amounts in centavos (whole numbers): ₱185 is 18500
export const toCentavos = (pesos: number) => Math.round(pesos * 100);
