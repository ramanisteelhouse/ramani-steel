import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";

import { JsonLd } from "@/components/json-ld";
import { QuoteForm } from "@/components/quote-form";
import { HeroSlider, HeroSlides, HeroSlideTabs } from "@/components/hero-slider";
import { WhyRamani } from "@/components/why-ramani";
import { CountUp } from "@/components/count-up";
import { ButtonLink, Card, Designation, Section, SectionHeading } from "@/components/ui";
import { getIndustries, getProducts, productPath } from "@/lib/data";
import {
  boxProps, FORM_PHOTOS, HERO_SLIDES, industryCardImage, PROCESSING_PHOTOS, rangeImage, VISIT_IMAGES,
} from "@/lib/images";
import {
  NIPPON_PARTNERSHIP, PROCESSING, PRODUCT_FORMS, SITE,
  SOURCING_COUNTRIES, yearsInBusiness,
} from "@/lib/site";
import { buildMetadata, faqSchema, jsonLdGraph } from "@/lib/seo";
import { fitTitle } from "@/lib/seo-title";
import { HOME_SEO } from "@/lib/seo-pages";

export const metadata: Metadata = buildMetadata({
  title: fitTitle(HOME_SEO.titles),
  description: HOME_SEO.description,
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
      "Aerospace, oil and gas, chemical, pharmaceutical, medical implant, automobile, lithium-ion and EV battery, construction and electrical industries.",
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

/**
 * The range as the company states it on its own flyer.
 *
 * Every entry maps to a category page on this site, so the hero names what the
 * catalogue can actually show. Trade names stay lowercase-free and unmarked
 * here; the trademark notice sits in the footer, where it applies site-wide.
 */
const HERO_RANGE = [
  { name: "Pure Nickel", slug: "pure-nickel" },
  { name: "Inconel", slug: "inconel" },
  { name: "Incoloy", slug: "incoloy" },
  { name: "Monel", slug: "monel" },
  { name: "Hastelloy", slug: "hastelloy" },
  { name: "Nimonic", slug: "nimonic" },
  { name: "Titanium Grade 1–23", slug: "titanium" },
  { name: "Stainless Steel 303–347H", slug: "stainless-steel" },
  { name: "Duplex & Super Duplex", slug: "duplex-super-duplex" },
  { name: "6Mo Stainless", slug: "6mo-stainless" },
  { name: "Busbars & Nickel Strip", slug: "busbars" },
  { name: "Metal Powder", slug: "metal-powder" },
];

/**
 * The nine material families, worded as the company's own brochure lists them.
 *
 * This is what a first-time visitor needs from the page: what is supplied, in the
 * names they search by. Every slug is a category page on this site. The grades are
 * a representative selection from the brochure, not the full list, which the
 * category page gives.
 */
const RANGE: { slug: string; name: string; grades: string; mark?: string }[] = [
  { slug: "pure-nickel", name: "Pure Nickel", grades: "Nickel 200 · 201 · N6 · 270" },
  {
    slug: "nickel-alloys",
    name: "Nickel Alloys & Super Alloys",
    grades: "Inconel 600, 625, 718, 725, X750 · Incoloy 800H, 825 · Monel 400, R-405, K500 · Hastelloy C276, C22, X · Nimonic 75, 80A, 90",
  },
  {
    slug: "titanium",
    name: "Titanium & Titanium Alloys",
    grades: "Grade 1, 2, 3, 4, 5 (Ti-6Al-4V), 6, 7, 9, 12, 23 (Ti-6Al-4V ELI)",
  },
  {
    slug: "stainless-steel",
    name: "Stainless Steel",
    grades: "303 · 304, 304H, 304L · 309S · 310, 310S · 316, 316L · 317L · 321H · 347H",
  },
  {
    slug: "duplex-super-duplex",
    name: "Duplex & Super Duplex",
    grades: "Duplex 31803 · Super duplex 32750, 32760 · 17-4PH · 15-5PH · XM19",
  },
  { slug: "6mo-stainless", name: "6Mo Stainless Steel", grades: "904L · SMO 254 · SMO 654 · AL6XN · Alloy 926", mark: "6Mo" },
  {
    slug: "special-stainless",
    name: "Special Stainless Steel",
    grades: "Alloy 330 · Alloy 20 · Alloy 28 · Alloy 31 · Alloy 59 · Alloy 253MA",
    mark: "Special",
  },
  {
    slug: "busbars",
    name: "Busbars & Nickel Strip",
    grades: "Nickel strip and busbar · copper · aluminium · nickel-plated copper and steel · nickel-copper sandwich",
  },
  {
    slug: "metal-powder",
    name: "Metal Powders for Additive Manufacturing",
    grades: "Inconel 625, 718 · Ti-6Al-4V Grade 5 and 23 ELI · CoCrMo · AlSi10Mg · 316L, 17-4PH, 15-5PH · H13 · MS1",
  },
];

const POPULAR_SLUGS = [
  "inconel-625", "hastelloy-c276", "titanium-grade-5",
  "stainless-steel-316l", "duplex-2205", "904l",
];

export default async function HomePage() {
  const [industries, products] = await Promise.all([getIndustries(), getProducts()]);

  const years = yearsInBusiness();

  return (
    <>
      <JsonLd json={jsonLdGraph(faqSchema(FAQS))} />

      <PowderLaunchBanner />

      {/* ---------------------------------------------------------------- Hero */}
      <HeroSlider slides={HERO_SLIDES}>
      <section className="relative isolate overflow-hidden bg-carbon">
        {/* Depth behind the 3D: a wash of the logo gradient, never a flat fill. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(120%_90%_at_75%_15%,rgba(62,92,102,0.55),transparent_60%)]"
        />
        {/* Four photographs cross-fade here (hero-slider.tsx). A flat wash over them keeps
            the headline legible whichever slide is showing. */}
        <HeroSlides />
        <div aria-hidden="true" className="absolute inset-0 bg-carbon/50 md:bg-carbon/25" />

        {/*
          Contrast scrim. The bars rotate continuously, so no fixed composition can
          guarantee they stay clear of the headline — this keeps text legible over
          whatever drifts behind it.

          Two layers because the 3D scene only exists from md up. Below it the whole
          hero is text on a gradient. From md up the scrim is confined to the text
          column and falls away to nothing by ~72% of the width: the previous
          full-width version was still ~85% black through the middle of the page,
          where the bars are, and dimmed bright steel to look black on screen no
          matter how it was lit.
        */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-r from-carbon via-carbon/85 to-transparent md:hidden"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden bg-[linear-gradient(90deg,#0b1013_0%,rgba(11,16,19,0.92)_38%,rgba(11,16,19,0.8)_52%,rgba(11,16,19,0.22)_64%,transparent_74%)] md:block"
        />

        <div className="container-page relative py-24 md:py-36">
          <div className="max-w-3xl">
            <p className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-brand-200 backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-accent-500" />
              Established {SITE.foundedYear} · {years} years in metals
            </p>

            {/* Material names are proper nouns here, capitalised as the company
                writes them on its own literature. */}
            <h1 className="text-display text-white">
              Nickel Alloys, Titanium and
              <br className="hidden sm:block" />{" "}
              <span className="brand-gradient-text">Stainless Steel</span> Stockist in Mumbai
            </h1>

            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-steel-200 md:text-xl">
              Supplier and stockist of Nickel &amp;
              Nickel Alloys, Stainless Steel, Titanium &amp; Titanium Alloys,
              Duplex, Super Duplex and High-Performance Stainless Steel,
              supplying aerospace, oil &amp; gas, chemical, pharmaceutical,
              medical implant and lithium-ion battery manufacturers from Mumbai. We also manufacture nickel
              strips and busbars.
            </p>

            {/*
              The range, named — and each one a link.

              A buyer scanning the hero is looking for their grade, not a
              positioning statement — and an answer engine reading it needs the
              nouns. Each name here is a category that exists on the site, so
              every word is a claim the catalogue backs; making each chip a
              link to that category page is what turns the claim into a path
              to the material, one click from the hero.
            */}
            <ul className="mt-8 flex flex-wrap gap-x-2.5 gap-y-2 text-sm text-steel-300">
              {HERO_RANGE.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/products/${item.slug}`}
                    className="block rounded-full border border-white/15 bg-white/5 px-3 py-1 backdrop-blur-sm transition-colors hover:border-white/35 hover:bg-white/10 hover:text-white"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/request-quote" variant="onDark" className="px-7">
                Request an Offer
              </ButtonLink>
              <ButtonLink
                href="#range"
                variant="secondary"
                className="border-white/25 bg-white/5 px-7 text-white backdrop-blur-sm hover:border-white/40 hover:bg-white/10"
              >
                See what we supply
              </ButtonLink>
            </div>

            <HeroSlideTabs className="mt-10" />
          </div>
        </div>

        {/* Stats sit on the hero itself rather than in their own band. */}
        <div className="container-page relative border-t border-white/10">
          <dl className="grid grid-cols-2 gap-y-8 py-10 md:grid-cols-4">
            <Stat value={years} label="Years in metals" still />
            <Stat value={products.length} suffix="+" label="Grades catalogued" />
            <Stat value={industries.length} label="Industries served" />
            <Stat value={SOURCING_COUNTRIES.length} label="Countries sourced" />
          </dl>
        </div>
      </section>
      </HeroSlider>

      {/* ------------------------------------------------------ What we supply */}
      <Section id="range">
        <SectionHeading
          eyebrow="What we supply"
          title="Nickel alloys, titanium, stainless steel, busbars and powder"
          description="Nine material families, held in Mumbai. Each tile names the grades we supply; open one for sizes and specifications."
        />

        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {RANGE.map((family) => (
            <li key={family.slug}>
              <RangeTile {...family} />
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col gap-4 rounded-lg border border-line bg-surface-subtle p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-steel-800">
            <strong>Grade not listed?</strong> Send the grade, form and quantity and we
            will confirm what is in stock.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/request-quote">Request an Offer</ButtonLink>
            <ButtonLink href="/products" variant="secondary">
              Browse all {products.length} grades
            </ButtonLink>
          </div>
        </div>
      </Section>

      {/* ----------------------------------------------------------- Industries */}
      <Section tone="subtle" id="industries" className="defer-render">
        <SectionHeading
          eyebrow="Industries we serve"
          title="Aerospace, oil & gas, medical implants, lithium-ion batteries and more"
          description="Material selection changes with the service environment. These are the sectors we supply most often; open one to see the grades each tends to use."
        />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {industries.map((industry) => (
            <li key={industry.slug} className="flex">
              <Card
                className="w-full"
                href={`/industries/${industry.slug}`}
                title={industry.name}
                description={industry.summary}
                image={industryCardImage(industry.slug)}
              />
            </li>
          ))}
        </ul>
      </Section>

      {/* ------------------------------------------------------------ About us */}
      <WhyRamani />

      {/* ------------------------------------------------- Nippon partnership */}
      <Section>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="reveal">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
              Mill collaboration
            </p>
            <h2 className="text-display-sm text-steel-900">
              A letter of intention from Nippon Steel Stainless Steel Corporation, Japan
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-muted">
              On {NIPPON_PARTNERSHIP.letter.date}, NSSC expressed its firm intention to
              collaborate with {SITE.name} on the {NIPPON_PARTNERSHIP.activitiesText} of
              its stainless steel and nickel alloy plates in India.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/about#nippon-letter" variant="brand">Read the letter</ButtonLink>
              <ButtonLink href="/about" variant="secondary">
                About us
              </ButtonLink>
            </div>
          </div>

          {/* The visit itself. Photographs of the people and the commemorative plate
              say more than the sentence beside them. */}
          <div className="reveal grid gap-5">
            <figure className="overflow-hidden rounded-lg border border-line">
              <Image
                src={VISIT_IMAGES.plaque.src}
                alt={VISIT_IMAGES.plaque.alt}
                width={VISIT_IMAGES.plaque.width}
                height={VISIT_IMAGES.plaque.height}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="h-auto w-full"
              />
              <figcaption className="border-t border-line bg-surface-subtle px-4 py-3 text-sm text-muted">
                The NSSC team with ours at our Mumbai office, with the commemorative
                plate marking {SITE.name}&rsquo;s 50 years in metals.
              </figcaption>
            </figure>
          </div>
        </div>
      </Section>

      {/* ------------------------------------------------ Forms and processing */}
      <Section tone="dark" className="bg-carbon" id="forms">
        <SectionHeading
          tone="dark"
          eyebrow="Forms and processing"
          title="Every form, cut to your size"
          description="Send the form, size and quantity. We confirm what is in stock and cut it to your dimensions."
        />

        <h3 className="mt-12 text-lg font-semibold text-white">Available forms</h3>
        <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {FORM_PHOTOS.map((form) => (
            <li key={form.label}>
              {/* The picture opens the first page; the line under it names them all. */}
              <Link
                href={form.links[0].href}
                aria-label={`${form.label}: ${form.links[0].label}`}
                className="group block rounded-lg"
              >
                <PhotoTile photo={form} ratio="aspect-square" sizes="(max-width: 640px) 50vw, 25vw" />
              </Link>
              <ul className="mt-1 flex flex-wrap gap-x-4 text-sm">
                {form.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="inline-block py-2.5 text-steel-300 underline-offset-4 hover:text-white hover:underline">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        <h3 className="mt-14 text-lg font-semibold text-white">In-house processing</h3>
        <ul className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {PROCESSING_PHOTOS.map((step) => (
            <li key={step.label}>
              <PhotoTile photo={step} ratio="aspect-2/1" sizes="(max-width: 1024px) 50vw, 25vw" />
            </li>
          ))}
        </ul>
        <p className="mt-6 text-steel-300">
          Also punching and band saw cutting, with prototypes on laser and waterjet and volume
          production by stamping. Pictures are illustrative.{" "}
          <Link href="/infrastructure" className="font-semibold text-white underline-offset-4 hover:underline">
            See the production equipment
          </Link>
          .
        </p>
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
      <Section className="defer-render">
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
              Enquiry
            </p>
            <h2 className="text-display-sm text-white">Send us your requirement</h2>
            <p className="mt-6 text-lg leading-relaxed text-steel-300">
              Tell us the grade, form and quantity. Our sales team will come back
              with availability and our offer.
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
                className="mt-1 inline-block py-1.5 text-steel-300 hover:text-white"
              >
                {SITE.email}
              </a>
            </div>
          </div>

          <div className="enquiry-panel rounded-lg p-6 md:p-8">
            <QuoteForm compact />
          </div>
        </div>
      </Section>
    </>
  );
}

/** Announces the powder range. The whole banner is one link to the powder page. */
function PowderLaunchBanner() {
  const photo = rangeImage("metal-powder");
  return (
    <aside aria-label="New launch: metal powders" className="border-b border-white/10 bg-brand-800">
      <Link href="/products/metal-powder" className="group container-page flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:gap-5">
        {photo && (
          <Image src={photo.thumb} alt="" aria-hidden="true" width={96} height={72} loading="eager" className="hidden h-18 w-24 shrink-0 rounded-md object-cover sm:block" />
        )}
        <span className="flex-1">
          <span className="inline-block rounded-full bg-white px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-steel-900">
            New launch
          </span>
          <span className="mt-1.5 block text-lg font-bold leading-snug text-white">
            We have launched metal powders for additive manufacturing
          </span>
          <span className="block text-sm text-white/85">
            Nickel, titanium, stainless steel, cobalt-chrome and aluminium alloy powders.
          </span>
        </span>
        <span className="shrink-0 self-start rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-steel-900 transition-colors group-hover:bg-steel-100 sm:self-auto">
          Explore metal powders →
        </span>
      </Link>
    </aside>
  );
}

function Stat({
  value,
  suffix,
  label,
  still = false,
}: {
  value: number;
  suffix?: string;
  label: string;
  /** No count-up: a search engine can catch the number half way there. */
  still?: boolean;
}) {
  return (
    <div>
      <dt className="sr-only">{label}</dt>
      <dd>
        {still ? (
          <span className="block text-4xl font-bold tracking-tight text-white md:text-5xl">
            {value}
            {suffix}
          </span>
        ) : (
          <CountUp
            value={value}
            suffix={suffix}
            className="block text-4xl font-bold tracking-tight text-white md:text-5xl"
          />
        )}
        <span className="mt-2 block text-sm text-steel-300">{label}</span>
      </dd>
    </div>
  );
}

/** A labelled photograph tile for the forms and processing grids. */
function PhotoTile({
  photo, ratio, sizes,
}: {
  photo: { label: string; thumb: string; alt: string; width: number; height: number };
  ratio: string;
  sizes: string;
}) {
  return (
    <figure className={`relative overflow-hidden rounded-lg border border-white/10 ${ratio}`}>
      <Image src={photo.thumb} alt={photo.alt} {...boxProps(photo.thumb)} sizes={sizes} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 hover:scale-105 group-focus-visible:scale-105" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/75 to-transparent" />
      <figcaption className="absolute inset-x-0 bottom-0 px-3 pb-2.5 text-sm font-semibold text-white">
        {photo.label}
      </figcaption>
    </figure>
  );
}

/** Marks a picture that shows the kind of thing, not our own material. */
function IllustrativeTag() {
  return (
    <span className="absolute bottom-2 left-2 rounded bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white/90 backdrop-blur-sm">
      Illustrative image
    </span>
  );
}

function RangeTile({
  slug,
  name,
  grades,
  mark,
}: {
  slug: string;
  name: string;
  grades: string;
  /** Shown large on the typographic tile, for a family with no photograph. */
  mark?: string;
}) {
  const image = rangeImage(slug);

  return (
    <Link
      href={`/products/${slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface transition-all hover:border-brand-400 hover:shadow-lg"
    >
      {image ? (
        <div className="relative aspect-4/3 overflow-hidden bg-steel-100">
          <Image
            src={image.thumb}
            alt={image.alt}
            {...boxProps(image.thumb)}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {image.illustrative && <IllustrativeTag />}
        </div>
      ) : (
        // No photograph of this family yet. A typographic tile says so honestly; a
        // borrowed picture of another family would not.
        <div className="flex aspect-4/3 flex-col items-center justify-center brand-gradient p-6 text-center">
          <span className="text-5xl font-bold tracking-tight text-white">{mark ?? name}</span>
          <span className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
            Stainless grades
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-semibold text-steel-900 group-hover:text-brand-700">{name}</h3>
        <p className="mt-2 text-sm leading-relaxed text-steel-700">{grades}</p>
        <span className="mt-auto pt-4 text-sm font-semibold text-brand-700">View grades →</span>
      </div>
    </Link>
  );
}
