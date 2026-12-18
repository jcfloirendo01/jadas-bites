import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { BUSINESS } from "@/lib/agent.ts";

export const metadata: Metadata = {
  title: "Privacy — Jada's Bites",
  description: "What customer details Jada's Bites collects when you order, why, and where they are kept.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <InfoPage title="Privacy">
      <p>This page explains what details we collect when you order from Jada&apos;s Bites on this website, why we need them, and where they are kept. You don&apos;t need an account to order.</p>
      <h2>What we collect</h2>
      <ul>
        <li>Your name, mobile number and delivery address (house no., street, barangay and city).</li>
        <li>What you ordered, the total, and any notes you add.</li>
        <li>Proof of payment: the GCash reference number you type, or the receipt photo or screenshot you upload.</li>
      </ul>
      <h2>Why we use it</h2>
      <ul>
        <li>To prepare your order and deliver it to you.</li>
        <li>To check your payment before we start your order.</li>
        <li>To text or call you about your order and its delivery.</li>
      </ul>
      <h2>Where it is kept</h2>
      <ul>
        <li>Your order details are saved in our order database, hosted by Supabase.</li>
        <li>Each order, including any receipt you upload, is emailed to our own Gmail inbox so we can prepare it. Receipt photos are not saved in the order database.</li>
        <li>Your browser keeps your bag, and for up to 24 hours the order you are waiting on, so the page can update when we confirm your payment. This stays on your device.</li>
      </ul>
      <p>The website doesn&apos;t use advertising or analytics trackers.</p>
      <h2>Questions</h2>
      <p>To ask what we hold about you, or to have it corrected or removed, contact us at <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a> or <a href={`tel:${BUSINESS.phoneIntl}`}>{BUSINESS.phone}</a>.</p>
    </InfoPage>
  );
}
