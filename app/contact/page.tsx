import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { BUSINESS, SITE_URL } from "@/lib/agent.ts";

export const metadata: Metadata = {
  title: "Contact — Jada's Bites",
  description: `Call ${BUSINESS.phone} or email ${BUSINESS.email} for orders, questions and delivery in Cabuyao, Laguna and across Luzon.`,
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  return (
    <InfoPage title="Contact">
      <p>Questions about the menu, an order you placed, or delivery to your area? Reach us any of these ways and we&apos;ll get back to you.</p>
      <h2>Phone</h2>
      <p><a href={`tel:${BUSINESS.phoneIntl}`}>{BUSINESS.phone}</a>. Call or text us. If you&apos;ve placed an order, include your name so we can find it quickly.</p>
      <h2>Email</h2>
      <p><a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a></p>
      <h2>Where we are</h2>
      <p>We&apos;re based in {BUSINESS.locality}, {BUSINESS.region}, Philippines. We&apos;re a delivery business: you order and pay on our website, and we bring it to you.</p>
      <h2>Delivery</h2>
      <ul>
        <li>Free delivery anywhere in Cabuyao, Laguna on orders of ₱500 or more.</li>
        <li>Anywhere else in Luzon by Lalamove or a similar rider app. The delivery fee is paid by you, separate from your order.</li>
      </ul>
      <h2>Ordering</h2>
      <p>Place your order at <a href={SITE_URL}>{SITE_URL.replace("https://", "")}</a> and pay with our GCash QR. After you pay, type the reference number or upload your receipt, and your screen updates as soon as we confirm your payment.</p>
    </InfoPage>
  );
}
