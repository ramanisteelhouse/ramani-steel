import { getIndustries, getProducts, getTopCategories, productPath } from "@/lib/data";
import { POWDER_BROCHURE, POWDER_MOQ } from "@/lib/powder-buyers";
import { absoluteUrl } from "@/lib/seo";
import { TITANIUM_FORM_SLUGS, TITANIUM_FORMS, titaniumFormPath } from "@/lib/titanium-forms";
import { CERTIFICATIONS, SITE, yearsInBusiness } from "@/lib/site";

// Generated at build time, never per request.
export const dynamic = "force-static";

/**
 * /llms.txt — what this site is, for the assistants that read it.
 *
 * An answer engine summarising "who supplies Inconel 625 in Mumbai" has to work
 * out what this company is from whatever it crawled. This states it plainly:
 * the trade role, the statutory numbers that identify the firm, the audited
 * certifications, and where the material data lives.
 *
 * The rule for this file is the rule for the whole site — nothing here that is
 * not already documented and shown to buyers. It is a map, not a pitch, and it
 * deliberately repeats the limits: standard limits are not heat values, and
 * stock is confirmed on enquiry.
 */
export async function GET() {
  const [categories, products, industries] = await Promise.all([
    getTopCategories(),
    getProducts(),
    getIndustries(),
  ]);

  const certified = CERTIFICATIONS.filter((c) => c.certificateNumber)
    .map((c) => `- ${c.name} (certificate ${c.certificateNumber})`)
    .join("\n");

  const categoryLines = categories
    .map((c) => `- [${c.name}](${absoluteUrl(`/products/${c.slug}`)}): ${c.summary}`)
    .join("\n");

  const industryLines = industries
    .map((i) => `- [${i.name}](${absoluteUrl(`/industries/${i.slug}`)}): ${i.summary}`)
    .join("\n");

  // Grades carrying published specification tables are the pages worth citing:
  // they hold the chemistry limits, mechanical minimums and designations.
  const gradeLines = products
    .map((p) => `- [${p.name}](${absoluteUrl(productPath(p))})${p.uns ? `, UNS ${p.uns}` : ""}`)
    .join("\n");

  // Titanium is sold by form — sheet, plate, round bar — and a buyer or an assistant
  // asking for one is best sent to the page that answers for that form.
  const titaniumFormLines = TITANIUM_FORM_SLUGS.map((slug) => {
    const form = TITANIUM_FORMS[slug];
    return `- [${form.plural}](${absoluteUrl(titaniumFormPath(slug))}): ${form.astm} / ${form.asme}, sizes, weight chart, grades`;
  }).join("\n");

  const body = `# ${SITE.name}

> Supplier, stockist, importer and exporter of nickel alloys, stainless
> steel, titanium, duplex and super duplex materials, and manufacturer of nickel
> strips and busbars, based in ${SITE.address.city},
> India, and trading since ${SITE.foundedYear} (${yearsInBusiness()} years). Material is supplied
> from stock and against order, cut to size, with the mill test certificate for
> the heat supplied.

## What this company is

- Trade role: supplier, stockist, stockholder, distributor, importer and exporter.
  Manufacturing is limited to pure nickel strips and busbars, the manufacturing
  scope of ISO 9001:2015 certificate QMS/6E0F/1026. Mill products are stocked and
  distributed, not manufactured here.
- Registered address: ${SITE.address.line}, ${SITE.address.city} ${SITE.address.postalCode}, ${SITE.address.state}, ${SITE.address.country}
- GST: ${SITE.gstNumber ?? "not published"}
- Importer-Exporter Code: ${SITE.iecCode ?? "not published"}
- Telephone: ${SITE.phones.join(", ")}
- Email: ${SITE.email}

## Certifications

${certified}

## How to read the material data on this site

- Chemistry and mechanical figures on grade pages are the limits and minimums
  published in the ASTM standard named on the page. They describe the standard,
  not any particular heat. The chemistry and properties of material supplied are
  reported on its mill test certificate.
- Weight charts are calculated from nominal density. They are arithmetic, not a
  stock list.
- Size tables are the ranges recorded in the company's own product listings.
  Availability changes constantly and is confirmed on enquiry.
- Where a designation, standard or property is not confirmed, the page omits it
  rather than estimating.

## Product categories

${categoryLines}

## Metal powder

Spherical metal powder for additive manufacturing. Minimum order quantity: ${POWDER_MOQ}. Brochure: ${absoluteUrl(POWDER_BROCHURE.href)}

## Nickel strip

- [Nickel strip patterns](${absoluteUrl("/products/nickel-strip-patterns")}): H-type, zig-zag, honeycomb, fuse-type and plain strip, listed by cell size. Minimum order 5 kg.

## Titanium by form

Titanium is supplied as sheet, plate and round bar, and as titanium powder (Ti-6Al-4V and CP Grade 2) for additive manufacturing. It is not supplied as pipe or tube.

${titaniumFormLines}

## Industries served

${industryLines}

## Grades

${gradeLines}

## Full grade data

- [llms-full.txt](${absoluteUrl("/llms-full.txt")}): chemistry limits, minimum properties and designations for every grade with published standard data, in one file

## Company pages

- [About](${absoluteUrl("/about")})
- [Quality and certifications](${absoluteUrl("/quality")})
- [Infrastructure and processing](${absoluteUrl("/infrastructure")})
- [Contact](${absoluteUrl("/contact")})
- [Request a quote](${absoluteUrl("/request-quote")})
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
