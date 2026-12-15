import type { Metadata } from "next";
import { Barlow_Condensed, Inter_Tight, Nothing_You_Could_Do } from "next/font/google";
import "./globals.css";

const display = Barlow_Condensed({ subsets: ["latin"], weight: ["700", "800", "900"], variable: "--f-display" });
const body = Inter_Tight({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--f-body" });
const hand = Nothing_You_Could_Do({ subsets: ["latin"], weight: "400", variable: "--f-hand" });

export const metadata: Metadata = {
  title: "Jada's Greens — Salad Bowls, Wraps, Sandos & Healthy Snacks",
  description: "Fresh salad bowls, pasta bowls, salad wraps, sandwiches and overnight oats. Order online for delivery — cash or GCash.",
  icons: { icon: "/assets/logo-circle.png", apple: "/assets/logo-circle.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${hand.variable}`}>
      <body>{children}</body>
    </html>
  );
}
