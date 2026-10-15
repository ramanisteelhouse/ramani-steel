import type { Metadata } from "next";
import Image from "next/image";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { ButtonLink, Section, SectionHeading } from "@/components/ui";
import { SITE_PHOTOS } from "@/lib/images";
import { breadcrumbSchema, buildMetadata, jsonLdGraph } from "@/lib/seo";
import { EQUIPMENT, PROCESSING, PRODUCT_FORMS, SITE } from "@/lib/site";

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Capability", path: "/infrastructure" },
];

export const metadata: Metadata = buildMetadata({
  title: "Manufacturing & Processing Capability",
  description:
    "Power presses, tool room and cutting capability at Ramani Steel House: stamping, punching, laser and waterjet cutting, slitting, shearing and band saw cutting for precision metal components.",
  path: "/infrastructure",
});

export default function InfrastructurePage() {
  return (
    <>
      <JsonLd json={jsonLdGraph(breadcrumbSchema(TRAIL))} />
      <Breadcrumbs trail={TRAIL} />

      <Section>
        <SectionHeading
          as="h1"
          eyebrow="Capability"
          title="Manufacturing and processing"
          description="Beyond stockholding, we cut, stamp and finish material in house. That means a prototype can be produced without tooling, and the same part can move to volume production when the design is settled."
        />

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-start">
          <div className="max-w-3xl space-y-5 leading-relaxed text-muted">
            <p>
              We support customers from prototype testing, using laser cutting and
              waterjet cutting, through to high volume manufacturing using the
              stamping process. This is the capability behind our busbar and precision
              sheet metal component work for lithium-ion battery manufacturers.
            </p>
          </div>
          <figure className=" overflow-hidden rounded-lg border border-line bg-surface">
            <div className="relative aspect-4/5">
              <Image
                src={SITE_PHOTOS.racks.src}
                alt={SITE_PHOTOS.racks.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
            <figcaption className="border-t border-line px-4 py-3 text-sm text-muted">
              Round bar, sheet and plate on the racks at our Mumbai stockroom, each marked with grade and size.
            </figcaption>
          </figure>
        </div>
      </Section>

      <Section tone="subtle">
        <h2 className="text-2xl font-bold text-steel-900">
          Production and tool room equipment
        </h2>
        <p className="mt-2 max-w-3xl text-muted">
          Machine makes, years and rated daily capacities, so you can judge whether
          your volumes fit.
        </p>

        <div className="table-scroll mt-6 rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
            <caption className="sr-only">
              Production and tool room equipment at {SITE.name}
            </caption>
            <thead>
              <tr className="border-b border-line bg-surface-subtle">
                <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Machine</th>
                <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Make</th>
                <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Year</th>
                <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Capacity</th>
              </tr>
            </thead>
            <tbody>
              {EQUIPMENT.map((item, i) => (
                <tr
                  key={`${item.machine}-${item.make}-${item.year}`}
                  className={i % 2 === 1 ? "bg-surface-subtle" : undefined}
                >
                  <th scope="row" className="border-b border-line px-4 py-3 font-medium text-steel-900">
                    {item.machine}
                  </th>
                  <td className="border-b border-line px-4 py-3 text-muted">{item.make}</td>
                  <td className="border-b border-line px-4 py-3 text-muted">{item.year}</td>
                  <td className="border-b border-line px-4 py-3 text-muted">
                    {item.capacity ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section>
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-steel-900">Processing services</h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {PROCESSING.map((process) => (
                <li
                  key={process}
                  className="rounded-md border border-line bg-surface-subtle px-3 py-1.5 text-sm font-medium text-steel-700"
                >
                  {process}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-steel-900">Forms we supply</h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {PRODUCT_FORMS.map((form) => (
                <li
                  key={form}
                  className="rounded-md border border-line bg-surface-subtle px-3 py-1.5 text-sm font-medium text-steel-700"
                >
                  {form}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section tone="dark">
        <SectionHeading
          tone="dark"
          title="Send us a drawing or a requirement"
          description="Prototype or production volume, we will tell you which process fits and what it costs."
        />
        <div className="mt-8">
          <ButtonLink href="/request-quote" variant="onDark">
            Request a quote
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
