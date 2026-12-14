import {
  getCategories, getIndustries, getProducts, productPath,
} from "@/lib/data";
import { TITANIUM_FORM_SLUGS, TITANIUM_FORMS, titaniumFormPath } from "@/lib/titanium-forms";

/**
 * The header menu, built from the catalogue at build time.
 *
 * Nothing here is typed by hand that the catalogue already knows: a grade added
 * to the database appears in the Materials menu on the next build, and a
 * withdrawn one disappears, so the menu cannot link to a page that is gone.
 *
 * The shape is deliberately plain data (labels and hrefs) so the header, a client
 * component, receives it as props without shipping any catalogue code.
 */

export type MenuLink = { label: string; href: string; note?: string };

export type MenuGroup = {
  /** Small heading above the links, e.g. "Inconel". Omitted for a single group. */
  heading?: string;
  links: MenuLink[];
};

export type MenuFamily = {
  slug: string;
  label: string;
  href: string;
  summary: string;
  groups: MenuGroup[];
  /** Number of grades, shown as "View all 38 grades". */
  count: number;
};

export type SiteMenu = {
  materials: MenuFamily[];
  industries: MenuLink[];
  services: MenuLink[];
  company: MenuLink[];
};

/** Short labels for the family list, where the catalogue name is long. */
const FAMILY_LABEL: Record<string, string> = {
  "nickel-alloys": "Nickel Alloys & Super Alloys",
  "titanium": "Titanium & Alloys",
  "metal-powder": "Metal Powders for Additive Manufacturing",
};

export async function buildMenu(): Promise<SiteMenu> {
  const [categories, products, industries] = await Promise.all([
    getCategories(),
    getProducts(),
    getIndustries(),
  ]);

  const top = categories.filter((c) => c.parentSlug === null).sort((a, b) => a.sortOrder - b.sortOrder);

  const materials: MenuFamily[] = top.map((family) => {
    const children = categories
      .filter((c) => c.parentSlug === family.slug)
      .sort((a, b) => a.sortOrder - b.sortOrder);

    const link = (p: (typeof products)[number]): MenuLink => ({ label: p.name, href: productPath(p) });

    const groups: MenuGroup[] = [];

    // Titanium is bought by form first, so its pages for sheet, plate and round bar lead.
    if (family.slug === "titanium") {
      groups.push({
        heading: "By form",
        links: TITANIUM_FORM_SLUGS.map((slug) => ({
          label: TITANIUM_FORMS[slug].plural,
          href: titaniumFormPath(slug),
        })),
      });
    }

    if (children.length > 0) {
      // Families that hang off sub-categories (Inconel, Incoloy, Monel...) show one
      // group each, and the family's own direct products first if it has any.
      const direct = products.filter((p) => p.categorySlug === family.slug);
      if (direct.length > 0) groups.push({ links: direct.map(link) });
      for (const child of children) {
        const grades = products.filter((p) => p.categorySlug === child.slug);
        if (grades.length > 0) {
          groups.push({
            heading: child.name,
            links: [{ label: `All ${child.name}`, href: `/products/${child.slug}` }, ...grades.map(link)],
          });
        }
      }
    } else {
      const grades = products.filter((p) => p.categorySlug === family.slug);
      groups.push({ heading: family.slug === "titanium" ? "Grades" : undefined, links: grades.map(link) });
    }

    const familySlugs = new Set([family.slug, ...children.map((c) => c.slug)]);
    return {
      slug: family.slug,
      label: FAMILY_LABEL[family.slug] ?? family.name,
      href: `/products/${family.slug}`,
      summary: family.summary,
      groups: groups.filter((g) => g.links.length > 0),
      count: products.filter((p) => familySlugs.has(p.categorySlug)).length,
    };
  });

  return {
    materials,
    industries: industries
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((i) => ({ label: i.name, href: `/industries/${i.slug}` })),
    services: [
      { label: "Cut to size and processing", href: "/infrastructure", note: "Laser, waterjet, slitting, shearing, stamping" },
      { label: "Busbars and nickel strip", href: "/products/busbars", note: "Made in-house to your cell layout" },
      { label: "Nickel strip patterns", href: "/products/nickel-strip-patterns", note: "H-type, zig-zag, honeycomb and fuse" },
      { label: "Metal Powders for Additive Manufacturing", href: "/products/metal-powder", note: "Datasheets for every grade" },
      { label: "Request a quote", href: "/request-quote", note: "Grade, form and quantity" },
      { label: "Download the brochure", href: "/brochure" },
    ],
    company: [
      { label: "About us", href: "/about", note: "Established 1974" },
      { label: "Quality and certificates", href: "/quality", note: "AS9120:2018, ISO 9001:2015" },
      { label: "Infrastructure", href: "/infrastructure" },
      { label: "Glossary of grades and terms", href: "/glossary" },
      { label: "Contact", href: "/contact" },
    ],
  };
}
