import type { Metadata } from "next";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { QuoteForm } from "@/components/quote-form";
import { Section, SectionHeading } from "@/components/ui";
import { breadcrumbSchema, buildMetadata, jsonLdGraph } from "@/lib/seo";
import { SITE } from "@/lib/site";

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Request a quote", path: "/request-quote" },
];

export const metadata: Metadata = buildMetadata({
  title: "Request a Quote for Nickel, Titanium and Stainless",
  description:
    "Send your grade, form, size and quantity to Ramani Steel House and our sales team will confirm availability and pricing.",
  path: "/request-quote",
});

export default function RequestQuotePage() {
  return (
    <>
      <JsonLd json={jsonLdGraph(breadcrumbSchema(TRAIL))} />
      <Breadcrumbs trail={TRAIL} />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <div>
            <SectionHeading
              as="h1"
              eyebrow="Get pricing"
              title="Request a quote"
              description="Tell us what you need and our sales team will come back with availability and pricing. The more detail you can give on grade, form and size, the faster we can quote."
            />

            <div className="mt-8 rounded-lg border border-line bg-surface-subtle p-6">
              <h2 className="text-base font-semibold text-steel-900">
                Helpful to include
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                {[
                  "Grade or UNS number, if you know it",
                  "Form: sheet, plate, coil, bar, pipe, tube, wire or strip",
                  "Dimensions: thickness, width, length or diameter",
                  "Quantity, in kg or pieces",
                  "Standard you are buying to, and any certification required",
                  "Where the material is going, for freight",
                ].map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-600" />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-muted">
                Not sure of the grade? Describe the service conditions instead and
                we will suggest options.
              </p>
            </div>

            <div className="mt-8 text-sm">
              <p className="font-semibold text-steel-900">Prefer to call?</p>
              <div className="mt-2 flex flex-col gap-1">
                {SITE.phones.map((phone) => (
                  <a
                    key={phone}
                    href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                    data-analytics="phone_click"
                    className="font-semibold text-brand-700 hover:underline"
                  >
                    {phone}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-line bg-surface p-6 md:p-8">
            <QuoteForm />
          </div>
        </div>
      </Section>
    </>
  );
}
