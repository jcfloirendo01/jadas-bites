// Money logic tests. Run with: node --test lib/order.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildOrderItems, toCentavos } from "./order.ts";
import { CATEGORIES, MENU } from "./menu.ts";

const first = MENU.find((m) => !CATEGORIES.find((c) => c.id === m.category)?.options)!;
const withAddOns = MENU.find((m) => (CATEGORIES.find((c) => c.id === m.category)?.addOns.length ?? 0) >= 2)!;

test("price comes from the menu, not the browser", () => {
  const r = buildOrderItems([{ product_id: first.id, quantity: 2, unit_price: 1, subtotal: 1 }]);
  assert.ok("items" in r);
  assert.equal(r.items[0].unit_price, first.price + (CATEGORIES.find((c) => c.id === first.category)?.options?.choices[0].price ?? 0));
  assert.equal(r.total, r.items[0].unit_price * 2);
});

test("add-ons are added once each; unknown add-ons are ignored", () => {
  const cat = CATEGORIES.find((c) => c.id === withAddOns.category)!;
  const [a, b] = cat.addOns;
  const base = withAddOns.price + (cat.options?.choices[0].price ?? 0);
  const r = buildOrderItems([{ product_id: withAddOns.id, quantity: 1, add_ons: [a.id, b.id, "free-lobster"] }]);
  assert.ok("items" in r);
  assert.equal(r.total, base + a.price + b.price);
});

test("bad quantities and unknown dishes are refused", () => {
  for (const quantity of [0, -1, 51, NaN]) assert.ok("error" in buildOrderItems([{ product_id: first.id, quantity }]));
  assert.ok("error" in buildOrderItems([{ product_id: "not-a-dish", quantity: 1 }]));
  assert.ok("error" in buildOrderItems([]));
  assert.ok("error" in buildOrderItems("nope"));
});

test("fractional quantities round down", () => {
  const r = buildOrderItems([{ product_id: first.id, quantity: 2.9 }]);
  assert.ok("items" in r);
  assert.equal(r.items[0].quantity, 2);
});

test("centavos are whole numbers", () => {
  assert.equal(toCentavos(185), 18500);
  assert.equal(toCentavos(0.1 + 0.2), 30);
});
