import type { Metadata } from "next";
import { Barlow_Condensed, Inter_Tight, Nothing_You_Could_Do } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/agent.ts";

const display = Barlow_Condensed({ subsets: ["latin"], weight: ["700", "800", "900"], variable: "--f-display" });
const body = Inter_Tight({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--f-body" });
const hand = Nothing_You_Could_Do({ subsets: ["latin"], weight: "400", variable: "--f-hand" });

export const metadata: Metadata = {
  title: "Jada's Bites — Salad Bowls, Wraps, Sandos & Healthy Snacks",
  description: "Fresh salad bowls, pasta bowls, salad wraps, sandwiches and overnight oats. Order online and pay by GCash. Free delivery in Cabuyao, Laguna on orders of 500 php or more.",
  icons: { icon: "/assets/logo-icon.png", apple: "/assets/logo-icon.png" },
  metadataBase: new URL(SITE_URL),
  // iPhones otherwise wrap phone numbers and addresses in links themselves, which changes the page behind React
  // and crashes the app when that text is swapped out (e.g. "Back to the menu" after a confirmed payment)
  formatDetection: { telephone: false, address: false, email: false },
  keywords: ["salad bowls", "pasta bowls", "salad wraps", "sandwiches", "overnight oats", "healthy food delivery", "Cabuyao", "Laguna"],
  openGraph: {
    type: "website",
    siteName: "Jada's Bites",
    locale: "en_PH",
    // the picture itself is app/opengraph-image.tsx (1200x630)
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // phone browsers can add their own class to <html> before the page starts; don't treat that as an error
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${hand.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
