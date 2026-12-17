import type { Metadata } from "next";
import Image from "next/image";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { ButtonLink, Section, SectionHeading } from "@/components/ui";
import { assetPath } from "@/lib/build-mode";
import { boxProps, PROCESSING_PHOTOS, SHIPMENT_PHOTOS } from "@/lib/images";
import { breadcrumbSchema, buildMetadata, jsonLdGraph } from "@/lib/seo";
import { EQUIPMENT, PROCESSING, PRODUCT_FORMS, SITE } from "@/lib/site";

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Capability", path: "/infrastructure" },
];

export const metadata: Metadata = buildMetadata({
  title: "Manufacturing & Processing Capability",
  description:
    "Power presses, tool room and cutting at Ramani Steel House: stamping, punching, laser and waterjet cutting, slitting, shearing and band saw cutting.",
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
          <figure>
            <div className="grid grid-cols-2 gap-2">
              {PROCESSING_PHOTOS.map((step) => (
                <div key={step.label} className="relative aspect-4/3 overflow-hidden rounded-md border border-line">
                  <Image src={step.thumb} alt={step.alt} fill sizes="(max-width: 1024px) 50vw, 20vw" className="object-cover" />
                  <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent px-2.5 pb-1.5 pt-6 text-sm font-semibold text-white">
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
            <figcaption className="mt-2 text-sm text-muted">
              The cutting and finishing processes we run. Pictures are illustrative.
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
                    {item.capacity ?? "On request"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section>
        <h2 className="text-2xl font-bold text-steel-900">Packing and despatch</h2>
        <p className="mt-2 max-w-3xl text-muted">
          Plate, sheet and coil are crated or strapped for the road and for shipping containers.
        </p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SHIPMENT_PHOTOS.map((photo) => (
            <li key={photo.src} className="relative aspect-4/3 overflow-hidden rounded-lg border border-line">
              <Image
                src={assetPath(photo.thumb)}
                alt={photo.alt}
                {...boxProps(photo.thumb)}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </li>
          ))}
        </ul>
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

      <Section>
        <div className="max-w-3xl">
          <h2 className="text-2xl font-bold text-steel-900">Choosing the right process</h2>
          <p className="mt-3 leading-relaxed text-muted">
            The process depends on the material, the thickness and how many parts you need.
            These are the usual choices:
          </p>
          <ul className="mt-5 list-disc space-y-3 pl-5 leading-relaxed text-muted">
            <li>
              <span className="font-semibold text-steel-800">Laser cutting</span> suits prototypes
              and parts with fine detail on thin to medium sheet. No tooling is needed.
            </li>
            <li>
              <span className="font-semibold text-steel-800">Waterjet cutting</span> cuts without heat,
              so the edge keeps the properties of the material as supplied. It is a common choice
              for titanium and nickel alloys, which heat can change near a cut.
            </li>
            <li>
              <span className="font-semibold text-steel-800">Stamping, punching and shearing</span> give
              the lowest cost per part once the design is settled, using press tooling.
            </li>
            <li>
              <span className="font-semibold text-steel-800">Slitting and band saw cutting</span>
              {" "}cut coil to width and bar and section to length.
            </li>
          </ul>
        </div>

        <div className="mt-10 max-w-3xl">
          <h2 className="text-2xl font-bold text-steel-900">What to send with a drawing</h2>
          <p className="mt-3 leading-relaxed text-muted">
            A drawing with dimensions and tolerances lets us say which process fits and what it
            costs. Please also send the material grade and thickness, the quantity for the first
            order and the expected yearly volume. If the part is for a regulated industry, tell us
            which documents its inspection needs.
          </p>
          <p className="mt-4 leading-relaxed text-muted">
            The machines above are the ones on our equipment record. If you need a process that is
            not shown, ask us before you assume we cannot do it.
          </p>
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
            Request an Offer
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
