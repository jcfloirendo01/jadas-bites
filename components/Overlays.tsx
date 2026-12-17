"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CATEGORIES, MENU, peso, type AddOn } from "@/lib/menu";
import FoodArt from "./FoodArt";
import { lineLabel, lineUnit, useCart } from "./cart";

function useEsc(fn: () => void, on: boolean) {
  useEffect(() => {
    if (!on) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && fn();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [fn, on]);
}

export function ItemModal() {
  const { picking, pick, add, setOpen } = useCart();
  // keep the last dish on screen while the close animation plays, then unmount
  const [item, setItem] = useState(picking);
  const [closing, setClosing] = useState(false);
  useEffect(() => {
    if (picking) { setItem(picking); setClosing(false); return; }
    setClosing(true);
    const t = setTimeout(() => { setItem(null); setClosing(false); }, 380);
    return () => clearTimeout(t);
  }, [picking]);
  const cat = item && CATEGORIES.find((c) => c.id === item.category)!;
  const [addOns, setAddOns] = useState<AddOn[]>([]);
  const [option, setOption] = useState<AddOn | undefined>();
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!picking) return; // don't reset choices mid-close
    setAddOns([]); setQty(1); setOption(CATEGORIES.find((c) => c.id === picking.category)?.options?.choices[0]);
  }, [picking]);
  useEsc(() => pick(null), !!picking);
  // centre the pop-up in the part of the screen you can actually see, measured in pixels before the first frame.
  // iPhone Chrome can work out "50% of the screen" as if its toolbars were hidden and correct it a moment later,
  // which made the pop-up open low and then jump up; a pixel position measured from the visible area can't jump
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current, vv = window.visualViewport;
    if (!el) return;
    const fit = () => {
      const h = vv?.height ?? window.innerHeight;
      el.style.top = `${(vv?.offsetTop ?? 0) + h / 2}px`;
      el.style.maxHeight = `${h * 0.92}px`;
    };
    fit();
    vv?.addEventListener("resize", fit);
    return () => vv?.removeEventListener("resize", fit);
  }, [item]);
  if (!item || !cat) return null;

  const unit = item.price + (option?.price ?? 0) + addOns.reduce((s, a) => s + a.price, 0);
  const toggle = (a: AddOn) => setAddOns((xs) => (xs.some((x) => x.id === a.id) ? xs.filter((x) => x.id !== a.id) : [...xs, a]));

  return (
    <>
      <div className={`scrim${closing ? " out" : ""}`} onClick={() => pick(null)} />
      <div ref={box} className={`modal${closing ? " out" : ""}`} role="dialog" aria-modal="true" aria-label={item.name} data-lenis-prevent>
        <button className="close" onClick={() => pick(null)} aria-label="Close">✕</button>
        <div className={`left ${item.category === "salad" || item.category === "pasta" || item.art.includes("rice") ? "spin" : ""}`} style={{ background: cat.bg }}><FoodArt item={item} /></div>
        <div className="right">
          <h3 className="display">{item.name}</h3>
          <p className="desc">{item.description}</p>
          <div className="macros"><span>~{item.kcal} kcal</span><span>{item.protein}g P</span><span>{item.carbs}g C</span><span>{item.fat}g F</span></div>

          {cat.options && (
            <div className="group">
              <h6>{cat.options.label}</h6>
              <div className="chips">
                {cat.options.choices.map((c) => (
                  <button key={c.id} className={`chip ${option?.id === c.id ? "on" : ""}`} onClick={() => setOption(c)}>
                    {c.name}{c.price > 0 && <small>+{peso(c.price)}</small>}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="group">
            <h6>Add-ons</h6>
            <div className="chips">
              {cat.addOns.map((a) => (
                <button key={a.id} className={`chip ${addOns.some((x) => x.id === a.id) ? "on" : ""}`} onClick={() => toggle(a)}>
                  {a.name}<small>+{peso(a.price)}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="foot-row">
            <div className="stepper">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Less">−</button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} aria-label="More">+</button>
            </div>
            <button className="pill dark" onClick={() => { add(item, addOns, option, qty); pick(null); }}>
              Add · {peso(unit * qty)}
            </button>
          </div>
          <button style={{ marginTop: 12, fontSize: 13, textDecoration: "underline", opacity: .7 }}
            onClick={() => { add(item, addOns, option, qty); pick(null); setOpen(true); }}>
            Add &amp; go to checkout
          </button>
        </div>
      </div>
    </>
  );
}

type Status = "idle" | "loading" | "done" | "error";

export function CartDrawer() {
  const { open, setOpen, lines, setQty, total, clear } = useCart();
  const [f, setF] = useState({ name: "", phone: "", address: "", notes: "" });
  const [zone, setZone] = useState<"gran_seville" | "banlic" | "other">("gran_seville");
  const [pay, setPay] = useState<"cash" | "gcash" | "online">("cash");
  const [paidOnline, setPaidOnline] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [err, setErr] = useState("");
  useEsc(() => setOpen(false), open);
  useEffect(() => { if (open && status === "done") setStatus("idle"); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  // back from the PayMongo page: paid -> empty the bag and say thanks; cancelled -> reopen the bag as it was
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const paid = q.get("paid") === "1", cancelled = q.get("pay") === "cancelled";
    if (!paid && !cancelled) return;
    window.history.replaceState(null, "", window.location.pathname);
    let t2: ReturnType<typeof setTimeout> | undefined;
    const t = setTimeout(() => { // after the saved bag has loaded
      setOpen(true);
      // a tick later, so opening the bag doesn't reset the thank-you back to the form
      t2 = setTimeout(() => { if (paid) { clear(); setPaidOnline(true); setStatus("done"); } else setErr("Payment cancelled. Your bag is still here."); }, 0);
    }, 0);
    return () => { clearTimeout(t); clearTimeout(t2); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // keep the sheet mounted while it pulls back up, then unmount
  const [shown, setShown] = useState(open);
  const [closing, setClosing] = useState(false);
  useEffect(() => {
    if (open) { setShown(true); setClosing(false); return; }
    setClosing(true);
    const t = setTimeout(() => { setShown(false); setClosing(false); }, 560);
    return () => clearTimeout(t);
  }, [open]);
  if (!shown) return null;

  const valid = lines.length > 0 && f.name.trim() && f.phone.trim().length >= 7 && f.address.trim();

  async function submit() {
    if (!valid) { setErr("Please fill in your name, phone and address."); return; }
    setStatus("loading"); setErr("");
    try {
      const res = await fetch(pay === "online" ? "/api/checkout" : "/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: f.name.trim(), customer_phone: f.phone.trim(), customer_address: f.address.trim(),
          notes: f.notes.trim() || null, delivery_zone: zone, payment_method: pay, total,
          items: lines.map((l) => ({
            product_id: l.itemId, product_name: lineLabel(l), quantity: l.qty,
            unit_price: lineUnit(l), subtotal: lineUnit(l) * l.qty,
            option: l.option?.id ?? null, add_ons: l.addOns.map((a) => a.id),
          })),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Something went wrong");
      if (pay === "online") { window.location.href = json.checkout_url; return; } // to PayMongo; the order is saved once they confirm the payment
      setStatus("done"); clear();
    } catch (e) {
      setStatus("error"); setErr(e instanceof Error ? e.message : "Something went wrong");
    }
  }

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  return (
    <>
      <div className={`scrim${closing ? " out" : ""}`} onClick={() => setOpen(false)} />
      <aside className={`drawer${closing ? " out" : ""}`} role="dialog" aria-modal="true" aria-label="Your bag">
        <button className="close" onClick={() => setOpen(false)} aria-label="Close">✕</button>
        <header><h3 className="display">Your bag</h3></header>
        <div className="body" data-lenis-prevent>
          {status === "done" ? (
            <div className="success">
              <div className="display">{paidOnline ? "Paid & in!" : "Order in!"}</div>
              {paidOnline
                ? <p>Thanks for paying online! We&apos;re tossing it fresh and will text you shortly to confirm delivery.</p>
                : <p>Thanks, {f.name.split(" ")[0]}! We&apos;re tossing it fresh. We&apos;ll confirm with you at {f.phone} shortly.</p>}
              <button className="pill dark" onClick={() => setOpen(false)}>Back to the menu</button>
            </div>
          ) : lines.length === 0 ? (
            <div className="empty">
              <div className="display">Bag&apos;s empty</div>
              <p className="hand" style={{ fontSize: 22, marginTop: 10 }}>your greens are waiting…</p>
              <button className="pill dark" style={{ marginTop: 24 }} onClick={() => setOpen(false)}>Browse the menu</button>
            </div>
          ) : (
            <>
              {lines.map((l) => {
                const m = MENU.find((x) => x.id === l.itemId)!;
                return (
                  <div className="line" key={l.key}>
                    <div className="mini">{m && <FoodArt item={m} />}</div>
                    <div>
                      <b>{l.name}</b>
                      {(l.option || l.addOns.length > 0) && <small>{[l.option?.name, ...l.addOns.map((a) => `+ ${a.name}`)].filter(Boolean).join(" · ")}</small>}
                      <div className="stepper">
                        <button onClick={() => setQty(l.key, l.qty - 1)} aria-label="Less">−</button>
                        <span>{l.qty}</span>
                        <button onClick={() => setQty(l.key, l.qty + 1)} aria-label="More">+</button>
                      </div>
                    </div>
                    <div className="end">
                      <div className="amt">{peso(lineUnit(l) * l.qty)}</div>
                      <button className="del" onClick={() => setQty(l.key, 0)} aria-label={`Remove ${l.name}`} title="Remove">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></svg>
                      </button>
                    </div>
                  </div>
                );
              })}

              <div className="form">
                <h6>Deliver to</h6>
                <label>Name<input value={f.name} onChange={set("name")} autoComplete="name" /></label>
                <label>Mobile number<input value={f.phone} onChange={set("phone")} inputMode="tel" autoComplete="tel" placeholder="09XX XXX XXXX" /></label>
                <label>Address<textarea rows={2} value={f.address} onChange={set("address")} autoComplete="street-address" placeholder="House no., street, subdivision" /></label>
                <label>Area</label>
                <div className="chips">
                  {([["gran_seville", "Gran Seville"], ["banlic", "Banlic"], ["other", "Other area"]] as const).map(([v, t]) => (
                    <button key={v} className={`chip ${zone === v ? "on" : ""}`} onClick={() => setZone(v)}>{t}</button>
                  ))}
                </div>
                <label>Payment</label>
                <div className="chips">
                  {([["cash", "Cash on delivery"], ["gcash", "GCash"], ["online", "Pay now: GCash, Maya or card"]] as const).map(([v, t]) => (
                    <button key={v} className={`chip ${pay === v ? "on" : ""}`} onClick={() => setPay(v)}>{t}</button>
                  ))}
                </div>
                <label>Notes (optional)<textarea rows={2} value={f.notes} onChange={set("notes")} placeholder="No tomatoes, dressing on the side, delivery time…" /></label>
              </div>
            </>
          )}
        </div>
        {status !== "done" && lines.length > 0 && (
          <footer>
            {err && <div className="err">{err}</div>}
            <div className="tot"><span style={{ fontWeight: 700 }}>Total</span><span className="display">{peso(total)}</span></div>
            <button className="pill dark" disabled={status === "loading"} onClick={submit}>
              {status === "loading" ? (pay === "online" ? "Opening payment…" : "Sending…") : pay === "online" ? "Pay now" : "Place order"}
            </button>
          </footer>
        )}
      </aside>
    </>
  );
}
