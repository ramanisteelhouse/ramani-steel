import type { Metadata } from "next";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { ButtonLink, Section, SectionHeading } from "@/components/ui";
import { breadcrumbSchema, buildMetadata, jsonLdGraph } from "@/lib/seo";
import {
  CORE_VALUES, MISSION, NIPPON_PARTNERSHIP, SITE, SOURCING_COUNTRIES,
  VISION, yearsInBusiness,
} from "@/lib/site";

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "About", path: "/about" },
];

export const metadata: Metadata = buildMetadata({
  title: "About Us — Metal Stockholders Since 1974",
  description:
    "Ramani Steel House is a family-owned partnership firm in Mumbai, importing and stockholding nickel alloys, stainless steel and titanium since 1974, and appointed by Nippon Steel Stainless Corporation, Japan.",
  path: "/about",
});

export default function AboutPage() {
  const years = yearsInBusiness();

  return (
    <>
      <JsonLd json={jsonLdGraph(breadcrumbSchema(TRAIL))} />
      <Breadcrumbs trail={TRAIL} />

      <Section>
        <SectionHeading
          as="h1"
          eyebrow={`Established ${SITE.foundedYear}`}
          title={`${years} years in metals`}
          description={SITE.tagline}
        />

        <div className="mt-8 max-w-3xl space-y-5 text-lg leading-relaxed text-muted">
          <p>
            {SITE.name} is a family-owned partnership firm based in Mumbai. We have
            worked in metals since {SITE.foundedYear}, importing and stockholding
            nickel and nickel-based alloys, stainless steel, titanium and titanium
            alloys, duplex, super duplex and high-performance stainless steel.
          </p>
          <p>
            Alongside stockholding, we manufacture nickel, copper, aluminium,
            nickel-plated steel, nickel-plated copper, clad and bi-metal busbars,
            primarily for lithium-ion battery manufacturers serving electric
            vehicle, solar and energy storage applications. We also produce
            precision sheet metal components, supporting customers from prototype
            work on laser and waterjet cutting through to volume production by
            stamping.
          </p>
        </div>
      </Section>

      <Section tone="subtle">
        <SectionHeading
          eyebrow="Partnership"
          title="Nippon Steel Stainless Corporation, Japan"
        />
        <div className="mt-6 max-w-3xl space-y-4 text-muted">
          <p>
            {NIPPON_PARTNERSHIP.partners[0]} and {NIPPON_PARTNERSHIP.partners[1]}{" "}
            have resolved to collaborate with {SITE.name} for{" "}
            {NIPPON_PARTNERSHIP.activities.join(", ")} of{" "}
            {NIPPON_PARTNERSHIP.scope}.
          </p>
          <p className="text-sm">
            This partnership covers hot-rolled plates in the stainless steel and
            nickel alloy series. Our other product lines are sourced through our
            wider global mill network.
          </p>
        </div>
      </Section>

      <Section>
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-steel-900">Our vision</h2>
            <p className="mt-3 leading-relaxed text-muted">{VISION}</p>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-steel-900">Our mission</h2>
            <p className="mt-3 leading-relaxed text-muted">{MISSION}</p>
          </div>
        </div>

        <div className="mt-12">
          <h2 className="text-2xl font-bold text-steel-900">Our values</h2>
          <ul className="mt-5 flex flex-wrap gap-2">
            {CORE_VALUES.map((value) => (
              <li
                key={value}
                className="rounded-md border border-line bg-surface-subtle px-3 py-1.5 text-sm font-medium text-steel-700"
              >
                {value}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tone="subtle">
        <SectionHeading
          eyebrow="Global network"
          title="Where we source from"
          description={`Over ${years} years we have built supply relationships across ${SOURCING_COUNTRIES.length} countries, which is what lets us meet the quality and lead time requirements our customers work to.`}
        />
        <ul className="mt-8 flex flex-wrap gap-2">
          {SOURCING_COUNTRIES.map((country) => (
            <li
              key={country}
              className="rounded-md border border-line bg-surface px-3 py-1.5 text-sm font-medium text-steel-700"
            >
              {country}
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="dark">
        <SectionHeading
          tone="dark"
          title="Work with us"
          description="Send us a requirement and our sales team will come back with availability and pricing."
        />
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/request-quote" variant="onDark">
            Request a quote
          </ButtonLink>
          <ButtonLink
            href="/contact"
            variant="secondary"
            className="border-steel-500 bg-transparent text-white hover:bg-steel-700"
          >
            Contact us
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
