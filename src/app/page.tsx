import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";

import { JsonLd } from "@/components/json-ld";
import { QuoteForm } from "@/components/quote-form";
import { HeroCanvas } from "@/components/hero-canvas";
import { ButtonLink, Designation, Section, SectionHeading } from "@/components/ui";
import {
  getTopCategories, getIndustries, getProducts, productPath,
} from "@/lib/data";
import { categoryImage, NSSC_IMAGE } from "@/lib/images";
import {
  NIPPON_PARTNERSHIP, PROCESSING, PRODUCT_FORMS, SITE,
  SOURCING_COUNTRIES, yearsInBusiness,
} from "@/lib/site";
import { buildMetadata, faqSchema, jsonLdGraph } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Nickel Alloy, Stainless Steel & Titanium Stockholder",
  description:
    "Importer and stockholder of nickel alloys, stainless steel, titanium, duplex and super duplex since 1974. Appointed by Nippon Steel Stainless Corporation, Japan. Mumbai.",
  path: "/",
});

/**
 * Homepage FAQs.
 *
 * Every answer is supported by BUSINESS_REQUIREMENTS.md §1. Questions buyers do ask
 * but the business has not yet answered — MOQ, lead times, test certificates — are
 * deliberately absent rather than answered speculatively.
 */
const FAQS = [
  {
    question: "What materials does Ramani Steel House stock?",
    answer:
      "Pure nickel, nickel alloys and super alloys (Inconel, Incoloy, Monel, Hastelloy and Nimonic), titanium and titanium alloys from Grade 1 to Grade 23, 300-series stainless steel, duplex and super duplex, 6Mo super-austenitic and special stainless grades. We also manufacture nickel, copper, aluminium and clad busbars.",
  },
  {
    question: "Which forms are these materials available in?",
    answer: `We supply ${PRODUCT_FORMS.join(", ").toLowerCase()}. Availability varies by grade, so send your requirement and we will confirm what is in stock.`,
  },
  {
    question: "Which industries does Ramani Steel House supply?",
    answer:
      "Aerospace, oil and gas, chemical, pharmaceutical, automobile, EV battery, construction and electrical industries.",
  },
  {
    question: "Where is Ramani Steel House located?",
    answer: `Our office is at ${SITE.address.line}, ${SITE.address.city} ${SITE.address.postalCode}, ${SITE.address.state}, ${SITE.address.country}. We have supplied customers in India and internationally since ${SITE.foundedYear}.`,
  },
  {
    question: "Can Ramani Steel House cut or process material to size?",
    answer: `Yes. Our in-house processing covers ${PROCESSING.join(", ").toLowerCase()}. We also produce precision sheet metal components, from prototypes on laser and waterjet through to volume production by stamping.`,
  },
];

const POPULAR_SLUGS = [
  "inconel-625", "hastelloy-c276", "titanium-grade-5",
  "stainless-steel-316l", "duplex-2205", "904l",
];

export default async function HomePage() {
  const [categories, industries, products] = await Promise.all([
    getTopCategories(),
    getIndustries(),
    getProducts(),
  ]);

  const years = yearsInBusiness();

  return (
    <>
      <JsonLd json={jsonLdGraph(faqSchema(FAQS))} />

      {/* ---------------------------------------------------------------- Hero */}
      <section className="relative isolate overflow-hidden bg-carbon">
        {/* Depth behind the 3D: a wash of the logo gradient, never a flat fill. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(120%_90%_at_75%_15%,rgba(62,92,102,0.55),transparent_60%)]"
        />
        <HeroCanvas />

        {/*
          Contrast scrim. The bars rotate continuously, so no fixed composition can
          guarantee they stay clear of the headline — this keeps text legible over
          whatever drifts behind it. Left-weighted so the metal still reads on the
          right, where there is no text.
        */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-r from-carbon via-carbon/85 to-transparent md:to-carbon/10"
        />

        <div className="container-page relative py-24 md:py-36">
          <div className="max-w-3xl">
            <p className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-brand-200 backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-accent-500" />
              Established {SITE.foundedYear} · {years} years in metals
            </p>

            <h1 className="text-display text-white">
              Nickel alloys, titanium and
              <br className="hidden sm:block" />{" "}
              <span className="brand-gradient-text">stainless steel</span>, in stock.
            </h1>

            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-steel-200 md:text-xl">
              India&rsquo;s leading importer and stockholder of nickel and
              nickel-based alloys, stainless steel, titanium, duplex and super
              duplex — supplying aerospace, oil &amp; gas, chemical, pharmaceutical
              and EV battery manufacturers from Mumbai.
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/request-quote" variant="onDark" className="px-7">
                Request a quote
              </ButtonLink>
              <ButtonLink
                href="/products"
                variant="secondary"
                className="border-white/25 bg-white/5 px-7 text-white backdrop-blur-sm hover:border-white/40 hover:bg-white/10"
              >
                View the range
              </ButtonLink>
            </div>
          </div>
        </div>

        {/* Stats sit on the hero itself rather than in their own band. */}
        <div className="container-page relative border-t border-white/10">
          <dl className="grid grid-cols-2 gap-y-8 py-10 md:grid-cols-4">
            <Stat value={years} label="Years in metals" />
            <Stat value={`${products.length}+`} label="Grades catalogued" />
            <Stat value={industries.length} label="Industries served" />
            <Stat value={SOURCING_COUNTRIES.length} label="Countries sourced" />
          </dl>
        </div>
      </section>

      {/* ------------------------------------------------- Nippon partnership */}
      <Section>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="reveal">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
              Mill partnership
            </p>
            <h2 className="text-display-sm text-steel-900">
              Appointed by Nippon Steel Stainless Corporation, Japan
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-muted">
              NSSC and Nippon Steel Trading Corporation have collaborated with{" "}
              {SITE.name} for {NIPPON_PARTNERSHIP.activities.join(", ")} of{" "}
              {NIPPON_PARTNERSHIP.scope}.
            </p>
            <p className="mt-4 leading-relaxed text-muted">
              For buyers that means Japanese mill material available from Indian
              stock, with the traceability of a mill-appointed channel — not a
              trader&rsquo;s assurance.
            </p>
            <div className="mt-8">
              <ButtonLink href="/about" variant="secondary">
                About the company
              </ButtonLink>
            </div>
          </div>

          {/* The mill stamp itself. Evidence beats a claim. */}
          <figure className="reveal relative overflow-hidden rounded-lg border border-line">
            <Image
              src={NSSC_IMAGE.src}
              alt={NSSC_IMAGE.alt}
              width={1200}
              height={900}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="h-auto w-full object-cover"
            />
            <figcaption className="border-t border-line bg-surface-subtle px-4 py-3 text-sm text-muted">
              NSSC mill marking on super duplex plate held in our Mumbai stock.
            </figcaption>
          </figure>
        </div>
      </Section>

      {/* ------------------------------------------------------- Product range */}
      <Section tone="subtle">
        <SectionHeading
          eyebrow="Product range"
          title="What we hold"
          description="Send a requirement and we will confirm current stock, form and size."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <CategoryCard
              key={category.slug}
              slug={category.slug}
              name={category.name}
              summary={category.summary}
            />
          ))}
        </div>
      </Section>

      {/* ------------------------------------------------ Forms and processing */}
      <Section tone="dark" className="bg-carbon">
        <div className="grid gap-12 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className="text-display-sm text-white">Available forms</h2>
            <ul className="mt-7 flex flex-wrap gap-2">
              {PRODUCT_FORMS.map((form) => (
                <Chip key={form}>{form}</Chip>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-display-sm text-white">In-house processing</h2>
            <ul className="mt-7 flex flex-wrap gap-2">
              {PROCESSING.map((process) => (
                <Chip key={process}>{process}</Chip>
              ))}
            </ul>
            <p className="mt-7 text-steel-300">
              Prototypes on laser and waterjet, volume production by stamping.{" "}
              <Link
                href="/infrastructure"
                className="font-semibold text-white underline-offset-4 hover:underline"
              >
                See the production equipment
              </Link>
              .
            </p>
          </div>
        </div>
      </Section>

      {/* ----------------------------------------------------------- Industries */}
      <Section>
        <SectionHeading
          eyebrow="Industries"
          title="Who we supply"
          description="Material selection changes entirely with the service environment. These are the sectors we supply most often."
        />
        <div className="mt-12 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {industries.map((industry) => (
            <Link
              key={industry.slug}
              href={`/industries/${industry.slug}`}
              className="group bg-surface p-6 transition-colors hover:bg-brand-50"
            >
              <h3 className="font-semibold text-steel-900 group-hover:text-brand-700">
                {industry.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {industry.summary}
              </p>
            </Link>
          ))}
        </div>
      </Section>

      {/* ----------------------------------------------------- Popular grades */}
      <Section tone="subtle">
        <SectionHeading eyebrow="Frequently requested" title="Popular grades" />
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR_SLUGS.map((slug) => {
            const product = products.find((p) => p.slug === slug);
            if (!product) return null;
            return (
              <li key={slug}>
                <Link
                  href={productPath(product)}
                  className="flex items-center justify-between gap-3 rounded-md border border-line bg-surface px-5 py-4 transition-all hover:border-brand-400 hover:shadow-md"
                >
                  <span className="font-medium text-steel-900">{product.name}</span>
                  {product.uns && <Designation>{product.uns}</Designation>}
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>

      {/* ------------------------------------------------------------------ FAQ */}
      <Section>
        <SectionHeading eyebrow="Questions" title="Frequently asked" />
        <dl className="mt-10 max-w-3xl">
          {FAQS.map((faq) => (
            <div key={faq.question} className="border-b border-line py-6 first:border-t">
              <dt className="text-lg font-semibold text-steel-900">{faq.question}</dt>
              <dd className="mt-2.5 leading-relaxed text-muted">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* ------------------------------------------------------------ Closing */}
      <Section tone="dark" className="bg-carbon">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-start lg:gap-16">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-accent-500">
              Get pricing
            </p>
            <h2 className="text-display-sm text-white">Send us your requirement</h2>
            <p className="mt-6 text-lg leading-relaxed text-steel-300">
              Tell us the grade, form and quantity. Our sales team will come back
              with availability and pricing.
            </p>

            <div className="mt-10 flex flex-col gap-2">
              {SITE.phones.map((phone) => (
                <a
                  key={phone}
                  href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                  data-analytics="phone_click"
                  className="text-xl font-semibold text-white hover:text-brand-300"
                >
                  {phone}
                </a>
              ))}
              <a
                href={`mailto:${SITE.email}`}
                data-analytics="email_click"
                className="mt-1 text-steel-300 hover:text-white"
              >
                {SITE.email}
              </a>
            </div>
          </div>

          <div className="rounded-lg bg-surface p-6 md:p-8">
            <QuoteForm compact />
          </div>
        </div>
      </Section>
    </>
  );
}

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div>
      <dt className="sr-only">{label}</dt>
      <dd>
        <span className="block text-4xl font-bold tracking-tight text-white md:text-5xl">
          {value}
        </span>
        <span className="mt-2 block text-sm text-steel-400">{label}</span>
      </dd>
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <li className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-steel-200">
      {children}
    </li>
  );
}

function CategoryCard({
  slug,
  name,
  summary,
}: {
  slug: string;
  name: string;
  summary: string;
}) {
  const image = categoryImage(slug);

  return (
    <Link
      href={`/products/${slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-line bg-surface transition-all hover:border-brand-400 hover:shadow-lg"
    >
      {image ? (
        <div className="relative aspect-4/3 overflow-hidden bg-steel-100">
          <Image
            src={image.thumb}
            alt={image.alt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      ) : (
        // No photograph for this family yet — a typographic panel reads as
        // deliberate where a generic stock photo would read as filler.
        <div className="flex aspect-4/3 items-center justify-center brand-gradient">
          <span className="px-4 text-center text-lg font-bold text-white/90">
            {name}
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-semibold text-steel-900 group-hover:text-brand-700">
          {name}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
          {summary}
        </p>
        <span aria-hidden="true" className="mt-4 text-sm font-semibold text-brand-700">
          View range →
        </span>
      </div>
    </Link>
  );
}
