import Link from "next/link";
import type { ReactNode } from "react";
import { ButtonLink, Section, SectionHeading } from "@/components/ui";
import { SITE } from "@/lib/site";

/**
 * The About section on the home page: what the company is, and the six things that
 * define how it works.
 *
 * Text only (inline icons, no images, no script): it adds almost nothing to page
 * weight, is plain HTML for search engines, and reads in one column on a phone.
 *
 * Wording stays inside what the company can stand behind. "Inventory is our largest
 * asset" says what inventory is to the business, not that it is the largest in the
 * trade. Test certificates are described as they are issued: the mill test
 * certificate with stocked mill products, third-party inspection on request.
 */

const ICON = {
  inventory: "M3 9l9-6 9 6v11a1 1 0 01-1 1H4a1 1 0 01-1-1z M9 21v-9h6v9",
  quality: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4",
  sourcing: "M12 3a9 9 0 100 18 9 9 0 000-18z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18",
  delivery: "M3 7h11v9H3z M14 10h4l3 3v3h-7z M7 19a2 2 0 100-4 2 2 0 000 4z M17 19a2 2 0 100-4 2 2 0 000 4z",
  inspection: "M9 4h6v3H9z M7 5H5v16h14V5h-2 M9 14l2 2 4-4",
  support: "M4 14v-2a8 8 0 0116 0v2 M4 14h3v5H4z M17 14h3v5h-3 M20 19a4 4 0 01-4 3h-2",
};

const POINTS: { icon: keyof typeof ICON; title: string; body: ReactNode }[] = [
  {
    icon: "inventory",
    title: "Inventory is our largest asset",
    body: "Our stock is the biggest asset in the business. Holding material in Mumbai lets us bring world-class alloys to customers locally, so they can plan around what is on the shelf instead of waiting on a mill order. We value your needs and help industry grow by being a dependable source.",
  },
  {
    icon: "quality",
    title: "Quality assurance",
    body: "Our quality system is guided by principles that support a culture of respect, and we make sure only the finest quality material goes into what we supply. We are certified to AS9120:2018 and ISO 9001:2015.",
  },
  {
    icon: "sourcing",
    title: "Product sourcing",
    body: "We cover the whole sourcing process, from finding the right suppliers to passing on design specifications. For direct materials and engineered goods we set up the supply chain and logistics control that keep supply steady.",
  },
  {
    icon: "delivery",
    title: "Quick delivery",
    body: "We apply strict controls so that dimensions and mechanical properties are accurate, and we deliver within the time agreed with you and to your requirement.",
  },
  {
    icon: "inspection",
    title: "Third-party inspection",
    body: "Our team keeps a close watch on quality. Stocked mill products come with the mill test certificate for the heat supplied, and if your order needs third-party inspection or particular reports, tell us with the enquiry and we will arrange it before you order.",
  },
  {
    icon: "support",
    title: "Customer support",
    body: "We build long-term relationships with customers through a trained local team, and we keep improving how we serve you.",
  },
];

export function WhyRamani() {
  return (
    <Section id="about-us" aria-labelledby="about-us-heading" className="defer-render">
      <SectionHeading
        eyebrow="About Ramani Steel House"
        title="A Mumbai stockist built on inventory, quality and delivery"
        description={`Since ${SITE.foundedYear}, ${SITE.name} has supplied nickel alloys, stainless steel, titanium and duplex from Mumbai, and we manufacture nickel strip and busbars for lithium-ion battery makers. Six things define how we work.`}
      />

      <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {POINTS.map((point) => (
          <li key={point.title} className="rounded-lg border border-line bg-surface p-6">
            <span className="grid size-11 place-items-center rounded-md bg-brand-50 text-brand-700">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={ICON[point.icon]} />
              </svg>
            </span>
            <h3 className="mt-4 text-lg font-semibold text-steel-900">{point.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{point.body}</p>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/about">Read our story</ButtonLink>
        <ButtonLink href="/quality" variant="secondary">
          Certificates and quality
        </ButtonLink>
        <Link href="/contact" className="inline-flex items-center px-2 py-2 font-semibold text-brand-700 hover:underline">
          Contact the sales desk
        </Link>
      </div>
    </Section>
  );
}
