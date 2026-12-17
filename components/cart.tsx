"use client";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { AddOn, MenuItem } from "@/lib/menu";

export interface CartLine {
  key: string;
  itemId: string;
  name: string;
  base: number;
  addOns: AddOn[];
  option?: AddOn;
  qty: number;
}

export const lineUnit = (l: CartLine) => l.base + (l.option?.price ?? 0) + l.addOns.reduce((s, a) => s + a.price, 0);
export const lineLabel = (l: CartLine) =>
  [l.name, l.option ? `(${l.option.name})` : "", l.addOns.length ? `+ ${l.addOns.map((a) => a.name).join(", ")}` : ""].filter(Boolean).join(" ");

interface Ctx {
  lines: CartLine[];
  count: number;
  total: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  picking: MenuItem | null;
  pick: (m: MenuItem | null) => void;
  add: (item: MenuItem, addOns: AddOn[], option: AddOn | undefined, qty: number) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
}

const CartCtx = createContext<Ctx | null>(null);
// stable on its own: menu cards only need to open the pop-up, so they skip the re-render when it opens/closes
const PickCtx = createContext<(m: MenuItem | null) => void>(() => {});
const STORAGE = "jg-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [picking, pick] = useState<MenuItem | null>(null);

  useEffect(() => {
    try { const raw = localStorage.getItem(STORAGE); if (raw) setLines(JSON.parse(raw)); } catch {}
  }, []);
  useEffect(() => { localStorage.setItem(STORAGE, JSON.stringify(lines)); }, [lines]);

  const value = useMemo<Ctx>(() => ({
    lines, open, setOpen, picking, pick,
    count: lines.reduce((s, l) => s + l.qty, 0),
    total: lines.reduce((s, l) => s + lineUnit(l) * l.qty, 0),
    add(item, addOns, option, qty) {
      const key = [item.id, option?.id ?? "", ...addOns.map((a) => a.id).sort()].join("|");
      setLines((ls) => {
        const hit = ls.find((l) => l.key === key);
        if (hit) return ls.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l));
        return [...ls, { key, itemId: item.id, name: item.name, base: item.price, addOns, option, qty }];
      });
      window.dispatchEvent(new CustomEvent("jg:added"));
    },
    setQty(key, qty) { setLines((ls) => (qty <= 0 ? ls.filter((l) => l.key !== key) : ls.map((l) => (l.key === key ? { ...l, qty } : l)))); },
    clear() { setLines([]); },
  }), [lines, open, picking]);

  return <PickCtx.Provider value={pick}><CartCtx.Provider value={value}>{children}</CartCtx.Provider></PickCtx.Provider>;
}

export const usePick = () => useContext(PickCtx);

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart outside provider");
  return c;
}
