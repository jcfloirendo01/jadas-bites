import type { Metadata } from "next";
import Site from "@/components/Site";
import { businessJsonLd } from "@/lib/agent.ts";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd()).replace(/</g, "\\u003c") }} />
      <Site />
    </>
  );
}
