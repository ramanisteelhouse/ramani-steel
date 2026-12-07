import type { Metadata } from "next";
import Link from "next/link";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { BrochureGate } from "@/components/brochure-gate";
import { JsonLd } from "@/components/json-ld";
import { Section, SectionHeading } from "@/components/ui";
import { breadcrumbSchema, buildMetadata, jsonLdGraph } from "@/lib/seo";
import { NIPPON_PARTNERSHIP, PROCESSING, SITE } from "@/lib/site";

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Brochure", path: "/brochure" },
];

/**
 * What the leaflet itself lists, read from the PDF (public/documents). Keep in step with
 * it: this page must not promise sections the file does not have.
 */
const CONTENTS: [string, string][] = [
  ["What we do", "Who we are and what we supply: an importer and stockholder of nickel and nickel alloys, stainless steel, titanium, duplex and high-performance stainless, and a manufacturer of busbars and precision sheet metal components."],
  ["Range", "Pure nickel; Inconel, Incoloy, Monel, Hastelloy and Nimonic; stainless steel and 6Mo stainless; special stainless alloys; titanium and titanium alloys (grades 1, 2, 3, 4, 5, 6, 7, 9, 12 and 23); duplex and super duplex; busbars; and metal alloy powder."],
  ["Forms", "Sheets, plates, coils, round bars, flat bars, pipes, tubes, precision strip coils and powder."],
  ["Processing", PROCESSING.join(", ") + "."],
  ["Industries", "Aerospace, oil and gas, pharmaceutical, automobile, construction, EV battery, electrical and chemical."],
  ["Contacts", "The sales team and the head office address and numbers."],
  ["Mill collaboration", `${NIPPON_PARTNERSHIP.partners.join(" and ")}, ${NIPPON_PARTNERSHIP.country}, have resolved to collaborate with ${SITE.name} on ${NIPPON_PARTNERSHIP.activitiesText} of ${NIPPON_PARTNERSHIP.scope.toLowerCase()}.`],
];

export const metadata: Metadata = buildMetadata({
  title: "Download the Ramani Steel House Brochure",
  description: `Download the ${SITE.name} company brochure (PDF): nickel alloys, stainless steel, titanium and duplex from Mumbai since ${SITE.foundedYear}.`,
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
          description={`The ${SITE.name} company brochure, a four-page PDF you can keep or forward to your purchase team. Enter your company name, email and mobile number, and the download opens straight away.`}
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

      <Section tone="subtle" aria-labelledby="inside-brochure">
        <h2 id="inside-brochure" className="text-2xl font-bold text-steel-900">
          What is in the brochure
        </h2>
        <p className="mt-3 max-w-3xl text-muted">
          A short leaflet for a purchase or quality team: the range we stock, the forms it comes
          in and how we can process it, with our contact details.
        </p>
        <dl className="mt-8 grid gap-4 md:grid-cols-2">
          {CONTENTS.map(([term, text]) => (
            <div key={term} className="rounded-lg border border-line bg-surface p-5">
              <dt className="font-semibold text-steel-900">{term}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-muted">{text}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-sm text-muted">
          Looking for a specific grade? Browse the{" "}
          <Link href="/products" className="font-semibold text-brand-700 hover:underline">
            full product range
          </Link>
          , or see our{" "}
          <Link href="/quality" className="font-semibold text-brand-700 hover:underline">
            certificates
          </Link>
          , which can be downloaded without leaving details.
        </p>
      </Section>
    </>
  );
}
