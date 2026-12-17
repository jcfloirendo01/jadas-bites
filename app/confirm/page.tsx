"use client";
// Opened from the Confirm payment button in the owner's order email. Confirming takes a second tap,
// so an email app that pre-opens links can't confirm a payment by itself.
import { useEffect, useState } from "react";

// opens the phone's Messages app with the customer's number and a ready-made text (iPhone uses "&body=")
function smsLink(c: { name: string; phone: string; total: number }) {
  const to = c.phone.replace(/^0/, "+63");
  const body = `Hi ${c.name}! Jada's Bites here. We've received your GCash payment of PHP ${c.total}. We're preparing your order now and will text you about delivery. Thank you!`;
  const iphone = typeof navigator !== "undefined" && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
  return `sms:${to}${iphone ? "&" : "?"}body=${encodeURIComponent(body)}`;
}

export default function ConfirmPayment() {
  const [q, setQ] = useState<{ id: string; k: string } | null>(null);
  const [state, setState] = useState<"ready" | "sending" | "done" | "error">("ready");
  const [msg, setMsg] = useState("");
  const [contact, setContact] = useState<{ name: string; phone: string; total: number } | null>(null);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setQ({ id: p.get("id") ?? "", k: p.get("k") ?? "" });
  }, []);

  async function confirm() {
    if (!q) return;
    setState("sending");
    const res = await fetch("/api/orders/confirm", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(q) }).catch(() => null);
    const json = await res?.json().catch(() => ({}));
    if (res?.ok) { setContact(json?.contact ?? null); setState("done"); }
    else { setState("error"); setMsg(json?.error || "Couldn't confirm. Please try again."); }
  }

  return (
    <main style={{ minHeight: "100dvh", display: "grid", placeItems: "center", padding: 24, background: "var(--cream)", color: "var(--forest)", textAlign: "center" }}>
      <div style={{ maxWidth: 420, display: "grid", gap: 18, justifyItems: "center" }}>
        {state === "done" ? (
          <>
            <h1 className="display" style={{ fontSize: 44 }}>Confirmed</h1>
            <p>The customer&apos;s screen now shows &quot;Payment confirmed!&quot;. You can start their order.</p>
            {contact && (
              <>
                <a className="pill dark" href={smsLink(contact)}>Text {contact.name}</a>
                <p style={{ fontSize: 14, opacity: 0.75 }}>Opens Messages with the text ready. Just tap Send.</p>
              </>
            )}
          </>
        ) : (
          <>
            <h1 className="display" style={{ fontSize: 44 }}>Confirm GCash payment?</h1>
            <p>Only confirm once you can see this payment, with the same reference number and amount, in your GCash.</p>
            <button className="pill dark" disabled={!q || state === "sending"} onClick={confirm}>
              {state === "sending" ? "Confirming…" : "Yes, payment received"}
            </button>
            {state === "error" && <p style={{ color: "#b3261e" }}>{msg}</p>}
          </>
        )}
      </div>
    </main>
  );
}
