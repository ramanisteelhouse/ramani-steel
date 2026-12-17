import type { Metadata } from "next";
import { assetPath } from "@/lib/build-mode";

import Image from "next/image";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { ButtonLink, Section, SectionHeading } from "@/components/ui";
import { RangeMosaic } from "@/components/range-mosaic";
import { VISIT_IMAGES } from "@/lib/images";
import { PAGE_SEO } from "@/lib/seo-pages";
import { fitTitle } from "@/lib/seo-title";
import { breadcrumbSchema, buildMetadata, jsonLdGraph } from "@/lib/seo";
import {
  CERTIFICATIONS, CORE_VALUES, LOCATIONS, MISSION, NIPPON_PARTNERSHIP, SITE,
  SOURCING_COUNTRIES,
  VISION, yearsInBusiness,
} from "@/lib/site";

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "About", path: "/about" },
];

export const metadata: Metadata = buildMetadata({
  title: fitTitle(PAGE_SEO.about.titles),
  description: PAGE_SEO.about.description,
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

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-start">
          <div className="max-w-3xl space-y-5 text-lg leading-relaxed text-muted">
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
          <RangeMosaic />
        </div>
      </Section>

      <Section tone="subtle">
        <SectionHeading
          eyebrow="Partnership"
          title="Nippon Steel Stainless Steel Corporation, Japan"
        />
        <div className="mt-6 max-w-3xl space-y-4 text-muted">
          <p>
            On {NIPPON_PARTNERSHIP.letter.date}, {NIPPON_PARTNERSHIP.letter.from}{" "}
            issued a letter of intent to collaborate with {SITE.name} on{" "}
            {NIPPON_PARTNERSHIP.activitiesText}, and to jointly promote and
            expand the business of its stainless steel and nickel alloy plates.
          </p>
          <p className="text-sm">
            This partnership covers hot-rolled plates in the stainless steel and
            nickel alloy series. Our other product lines are sourced through our
            wider global mill network.
          </p>
        </div>

        {/* The letter's words, set out as a letter. A transcription, not a scan, so it
            carries no signature, seal or logo of NSSC's. */}
        <figure id="nippon-letter" className="mt-10 max-w-3xl scroll-mt-28">
          <div className="rounded-lg border border-line border-t-4 border-t-brand-600 bg-surface p-6 shadow-sm sm:p-10">
            <p className="text-lg font-bold text-steel-900">NIPPON STEEL Stainless Steel Corporation</p>
            <p className="text-sm text-muted">Japan</p>
            <p className="mt-6 text-sm text-muted sm:text-right">{NIPPON_PARTNERSHIP.letter.date}</p>
            <p className="mt-4 font-semibold text-steel-900">Subject: {NIPPON_PARTNERSHIP.letter.subject}</p>
            <blockquote className="mt-5 leading-loose text-steel-800">
              <p>{NIPPON_PARTNERSHIP.letter.body}</p>
            </blockquote>
          </div>
          <figcaption className="mt-3 text-sm text-muted">
            Text of the letter of intention to {SITE.name}.
          </figcaption>
        </figure>

        {/* The visit itself. A photograph of the delegation and the commemorative
            plate is a stronger signal than the sentence above it. */}
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <figure className="overflow-hidden rounded-lg border border-line bg-surface">
            <Image
              src={VISIT_IMAGES.plaque.src}
              alt="Nippon Steel Stainless Steel Corporation delegation presenting a commemorative plate to the Ramani Steel House partners marking 50 years"
              width={VISIT_IMAGES.plaque.width}
              height={VISIT_IMAGES.plaque.height}
              sizes="(max-width: 768px) 100vw, 50vw"
              className="h-auto w-full object-cover"
            />
            <figcaption className="border-t border-line px-4 py-3 text-sm text-muted">
              The NSSC delegation presenting a commemorative plate to mark{" "}
              {SITE.name}&rsquo;s 50 years in metals, at our Mumbai office.
            </figcaption>
          </figure>

          <figure className="overflow-hidden rounded-lg border border-line bg-surface">
            <Image
              src={assetPath("/images/about/nssc-visit-1.webp")}
              alt="Representatives of Nippon Steel Stainless Steel Corporation with the Ramani Steel House team at the Mumbai office"
              width={1200}
              height={900}
              sizes="(max-width: 768px) 100vw, 50vw"
              className="h-auto w-full object-cover"
            />
            <figcaption className="border-t border-line px-4 py-3 text-sm text-muted">
              The NSSC team with ours during their visit to our Ramani office.
            </figcaption>
          </figure>
        </div>
      </Section>

      {/* Certifications summary — the detail lives on /quality */}
      <Section>
        <SectionHeading
          eyebrow="Accreditation"
          title="Independently certified"
          description="Our quality management system is third-party assessed, including to the aerospace standard written specifically for stockist distributors."
        />
        <ul className="mt-8 flex flex-wrap gap-3">
          {CERTIFICATIONS.map((cert) => (
            <li
              key={cert.name}
              className="rounded-md border border-line bg-surface-subtle px-4 py-2.5 text-sm font-semibold text-steel-800"
            >
              {cert.name}
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <ButtonLink href="/quality" variant="secondary">
            View certificates
          </ButtonLink>
        </div>
      </Section>

      {/* Locations — the ISO 9001 certificate names the head office only */}
      <Section tone="subtle">
        <SectionHeading eyebrow="Locations" title="Where we operate" />
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {LOCATIONS.map((location) => (
            <div
              key={location.label}
              className="rounded-lg border border-line bg-surface p-6"
            >
              <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-700">
                {location.label}
              </h3>
              <address className="mt-3 not-italic leading-relaxed text-muted">
                {location.lines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </div>
          ))}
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
          description="Send us a requirement and our sales team will come back with availability and our offer."
        />
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/request-quote" variant="onDark">
            Request an Offer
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
