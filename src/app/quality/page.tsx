import type { Metadata } from "next";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { ButtonLink, Section, SectionHeading } from "@/components/ui";
import { breadcrumbSchema, buildMetadata, jsonLdGraph } from "@/lib/seo";
import { SITE, SOURCING_COUNTRIES, yearsInBusiness } from "@/lib/site";

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Quality", path: "/quality" },
];

export const metadata: Metadata = buildMetadata({
  title: "Quality & Material Traceability",
  description:
    "How Ramani Steel House sources and verifies material: mill-sourced supply, test certificates with every order, and a global network built over five decades.",
  path: "/quality",
});

/**
 * Quality page.
 *
 * NOTE: there is deliberately no certifications list here.
 *
 * The company's ISO or other accreditations have not been supplied — the legacy
 * site's /certificates.html now returns 404 — and inventing or implying a
 * certification would be both false and, for an industrial buyer, materially
 * misleading. See BUSINESS_REQUIREMENTS.md §2 item 1.
 *
 * Once real certificates exist they go into the `certifications` table and render
 * here as a list with issuing body, number and validity, plus downloadable scans.
 * The section below is written so it reads as complete without them.
 */
export default function QualityPage() {
  return (
    <>
      <JsonLd json={jsonLdGraph(breadcrumbSchema(TRAIL))} />
      <Breadcrumbs trail={TRAIL} />

      <Section>
        <SectionHeading
          as="h1"
          eyebrow="Quality"
          title="How we source and verify material"
          description={`We consider it our responsibility to source and provide the highest quality materials at competitive prices. Over ${yearsInBusiness()} years we have built a supply network that lets us meet the quality and lead time requirements our customers work to.`}
        />
      </Section>

      <Section tone="subtle">
        <div className="grid gap-8 md:grid-cols-3">
          <QualityPoint
            title="Mill-sourced supply"
            body={`Material is imported through established mill relationships across ${SOURCING_COUNTRIES.length} countries, including our appointment by Nippon Steel Stainless Corporation, Japan for stainless steel and nickel alloy hot rolled plates.`}
          />
          <QualityPoint
            title="Documentation with every order"
            body="Material is supplied against the applicable ASTM or equivalent standard, with the mill test certificate for the heat supplied. Tell us what documentation your inspection process needs and we will confirm before dispatch."
          />
          <QualityPoint
            title="Verification before dispatch"
            body="Grade, form, dimensions and surface condition are checked against your order before material leaves us. Where a specific test or third-party inspection is required, tell us at enquiry stage so it can be arranged."
          />
        </div>
      </Section>

      <Section>
        <div className="max-w-3xl">
          <h2 className="text-2xl font-bold text-steel-900">
            Documentation we can provide
          </h2>
          <p className="mt-3 leading-relaxed text-muted">
            Requirements vary considerably between industries. Aerospace and oil
            &amp; gas buyers typically need more than a standard mill certificate,
            and it is far cheaper to agree that at enquiry stage than after
            material has shipped.
          </p>
          <p className="mt-4 leading-relaxed text-muted">
            Send us your inspection and test plan, or simply tell us the standard
            you are buying to, and we will confirm in writing what we can supply
            against it before you place an order.
          </p>
        </div>
      </Section>

      <Section tone="dark">
        <SectionHeading
          tone="dark"
          title="Ask about documentation for your order"
          description={`Tell us the grade, the standard and the certification you need. Our sales team will confirm what ${SITE.name} can supply.`}
        />
        <div className="mt-8">
          <ButtonLink href="/contact" variant="onDark">
            Talk to sales
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}

function QualityPoint({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-6">
      <h2 className="text-lg font-semibold text-steel-900">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted">{body}</p>
    </div>
  );
}
