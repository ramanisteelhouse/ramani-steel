import { getCategories, getIndustries, getProducts, productPath } from "@/lib/data";
import { POWDER_PACKS, powderDesignation } from "@/lib/powder-designations";
import type { SearchItem } from "@/lib/search";
import { gradeSpec } from "@/lib/specs";
import { TITANIUM_FORM_SLUGS, TITANIUM_FORMS, titaniumFormPath } from "@/lib/titanium-forms";

// Static export: written once at build time as /search-index.json.
export const dynamic = "force-static";

/**
 * The site search index.
 *
 * Built from the same catalogue the pages come from, so it can never list a grade
 * that has no page or miss one that does. Kept small on purpose (names, links, UNS
 * numbers and a few aliases, no descriptions): the browser downloads it only when a
 * visitor opens search.
 */
export async function GET() {
  const [categories, products, industries] = await Promise.all([
    getCategories(),
    getProducts(),
    getIndustries(),
  ]);
  const familyName = new Map(categories.map((c) => [c.slug, c.name]));

  const items: SearchItem[] = [
    ...products.map((p): SearchItem => {
      const aka = gradeSpec(p.slug)?.alsoKnownAs;
      const powder = powderDesignation(p.slug);
      const pack = POWDER_PACKS[p.slug];
      const extra = powder
        ? [...powder.astm, ...(powder.other ?? []), powder.shape, "metal powder additive manufacturing 3d printing", pack?.lot, pack?.productNo]
        : [];
      return {
        t: "Grade",
        n: p.name,
        h: productPath(p),
        s: [p.uns && `UNS ${p.uns}`, familyName.get(p.categorySlug)].filter(Boolean).join(" · "),
        k: [p.grade, p.uns, aka, p.slug.replace(/-/g, " "), ...extra].filter(Boolean).join(" "),
      };
    }),
    ...categories.map((c): SearchItem => ({
      t: "Material",
      n: c.name,
      h: `/products/${c.slug}`,
      s: c.parentSlug ? familyName.get(c.parentSlug) : "Material family",
    })),
    ...TITANIUM_FORM_SLUGS.map((slug): SearchItem => ({
      t: "Material",
      n: TITANIUM_FORMS[slug].plural,
      h: titaniumFormPath(slug),
      s: "Titanium by form",
      k: "titanium ti sheet plate round bar rod",
    })),
    {
      t: "Material",
      n: "Nickel strip patterns",
      h: "/products/nickel-strip-patterns",
      s: "H-type, zig-zag, honeycomb, fuse",
      k: "nickel strip h type zigzag honeycomb fuse fused battery 18650 21700 32650 32700 price",
    },
    ...industries.map((i): SearchItem => ({
      t: "Industry",
      n: i.name,
      h: `/industries/${i.slug}`,
      s: "Industry we supply",
    })),
    { t: "Page", n: "Request a quote", h: "/request-quote", s: "Send grade, form and quantity", k: "price enquiry rfq" },
    { t: "Page", n: "Contact", h: "/contact", s: "Phone, email and address", k: "phone whatsapp address map" },
    { t: "Page", n: "About us", h: "/about", s: "Since 1974" },
    { t: "Page", n: "Quality and certificates", h: "/quality", s: "AS9120:2018 and ISO 9001:2015", k: "iso as9120 certificate test" },
    { t: "Page", n: "Capability and processing", h: "/infrastructure", s: "Cutting, stamping, equipment", k: "laser waterjet slitting shearing stamping infrastructure" },
    { t: "Page", n: "Download the brochure", h: "/brochure", k: "pdf catalogue" },
    { t: "Page", n: "Glossary of grades and terms", h: "/glossary" },
    { t: "Page", n: "All industries", h: "/industries" },
    { t: "Page", n: "All products", h: "/products" },
  ];

  return Response.json(items, { headers: { "Cache-Control": "public, max-age=600" } });
}
