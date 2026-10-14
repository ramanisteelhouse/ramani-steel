import type { Metadata } from "next";
import Link from "next/link";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { BrochureGate } from "@/components/brochure-gate";
import { JsonLd } from "@/components/json-ld";
import { Section, SectionHeading } from "@/components/ui";
import { breadcrumbSchema, buildMetadata, jsonLdGraph } from "@/lib/seo";
import { SITE } from "@/lib/site";

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Brochure", path: "/brochure" },
];

export const metadata: Metadata = buildMetadata({
  title: "Download the Ramani Steel House Brochure",
  description: `Download the ${SITE.name} company brochure (PDF) — nickel alloys, stainless steel, titanium and duplex from Mumbai since ${SITE.foundedYear}.`,
  path: "/brochure",
});

export default function BrochurePage() {
  return (
    <>
      <JsonLd json={jsonLdGraph(breadcrumbSchema(TRAIL))} />
      <Breadcrumbs trail={TRAIL} />

      <Section>
        <SectionHeading
          as="h1"
          eyebrow="Brochure"
          title="Download our company brochure"
          description={`The ${SITE.name} company brochure, a short PDF you can keep or forward to your purchase team. Leave your mobile number and the download opens straight away.`}
        />
        <div className="mt-8">
          <BrochureGate />
        </div>
        <p className="mt-8 max-w-xl text-sm text-muted">
          Prefer to talk first? Call {SITE.phones[0]} or{" "}
          <Link href="/request-quote" className="font-semibold text-brand-700 hover:underline">
            send a quote request
          </Link>
          .
        </p>
      </Section>
    </>
  );
}
