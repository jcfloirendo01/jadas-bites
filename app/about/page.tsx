import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { BUSINESS, SITE_URL } from "@/lib/agent.ts";

export const metadata: Metadata = {
  title: "About — Jada's Bites",
  description: "Jada's Bites makes fresh salad bowls, pasta bowls, salad wraps, sandwiches and healthy snacks to order in Cabuyao, Laguna.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <InfoPage title="About us">
      <p>Jada&apos;s Bites is a small food business in {BUSINESS.locality}, {BUSINESS.region}, started in {BUSINESS.founded}. We make salad bowls, pasta bowls, salad wraps, sandwiches and sweet snacks like overnight oats and sticky rice, and every order is made fresh when you place it, with crisp lettuce and our house dressings.</p>
      <p>Desk lunches, gym days, rainy-day cravings, cheat-day regrets: we&apos;ll always toss it fresh for you. Every dish on our menu lists its estimated calories, protein, carbs and fat, so you can fit it into your day before you order.</p>
      <h2>How we work</h2>
      <ul>
        <li>You order on our website, <a href={SITE_URL}>{SITE_URL.replace("https://", "")}</a>, with no account needed.</li>
        <li>You pay by scanning our GCash QR, and we confirm your payment before we start your order.</li>
        <li>Delivery is free anywhere in Cabuyao, Laguna on orders of ₱500 or more. We also deliver anywhere in Luzon by Lalamove or a similar rider app, with the delivery fee paid by you.</li>
      </ul>
      <p>Questions? Call or text us at <a href={`tel:${BUSINESS.phoneIntl}`}>{BUSINESS.phone}</a> or email <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>.</p>
    </InfoPage>
  );
}
