import { getProducts, productPath } from "@/lib/data";
import { MATERIAL_STANDARDS } from "@/lib/material-standards";
import { absoluteUrl } from "@/lib/seo";
import { SITE, updatedOn } from "@/lib/site";
import { gradeSpec } from "@/lib/specs";

// Generated at build time, never per request.
export const dynamic = "force-static";

/**
 * /llms-full.txt — the grade data in one file, for assistants that ingest a site
 * whole rather than crawling it page by page.
 *
 * /llms.txt is the map; this is the territory. Every figure is the same one the
 * grade page shows, drawn from the same modules, so the two cannot disagree. Only
 * grades with published standard data appear, and the caveats travel with the
 * numbers: limits and minimums are the standard's, not the chemistry of any heat
 * supplied, which is reported on the mill test certificate.
 */
export async function GET() {
  const products = await getProducts();

  const sections = products.flatMap((product) => {
    const std = MATERIAL_STANDARDS[product.slug];
    if (!std) return [];
    const spec = gradeSpec(product.slug);
    const forms = [...new Set((spec?.sizes ?? []).map((s) => s.form))];

    const lines = [
      `## ${product.name}`,
      "",
      `- Page: ${absoluteUrl(productPath(product))}`,
      `- UNS: ${std.uns ?? "none"}${std.werkstoff ? `; Werkstoff Nr. ${std.werkstoff}` : ""}`,
      `- Type: ${std.type}`,
      `- Density: ${std.densityGcm3} g/cm³`,
      `- Standard basis: ${std.specBasis}`,
    ];
    if (forms.length > 0) lines.push(`- Forms in our listings: ${forms.join(", ")}`);
    if (std.mechanical) {
      const m = std.mechanical;
      lines.push(
        `- Minimum properties (${m.condition}): tensile ${m.tensileMpa} MPa, yield ${m.yieldMpa} MPa, elongation ${m.elongationPct}%`,
      );
    } else if (std.noMechanicalReason) {
      lines.push(`- Mechanical minimums: not tabulated. ${std.noMechanicalReason}`);
    }
    lines.push(
      `- Chemistry limits (weight %): ${std.chemistry.map((c) => `${c.element} ${c.limit}`).join("; ")}`,
    );
    if (std.chemistryNote) lines.push(`- Note: ${std.chemistryNote}`);
    if (spec?.applications.length) {
      lines.push(`- Applications: ${spec.applications.map((a) => a.sector).join("; ")}`);
    }
    return [lines.join("\n")];
  });

  const body = `# ${SITE.name}: grade data

> Standard limits and minimum properties for the grades ${SITE.name} supplies from
> ${SITE.address.city}, India. Same figures as the grade pages, in one file.
> Page content last updated ${updatedOn().iso}. Full site map: ${absoluteUrl("/llms.txt")}

## How to read this data

- Chemistry limits and mechanical minimums are those published in the ASTM
  standard named for each grade. They describe the standard, not any heat we
  have supplied; the chemistry and properties of material supplied are reported
  on its mill test certificate.
- Where a designation, standard or property is not confirmed, it is omitted.
- Availability, sizes and price are confirmed on enquiry: ${absoluteUrl("/request-quote")}

${sections.join("\n\n")}
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
