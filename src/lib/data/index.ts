import "server-only";
import { cache } from "react";
import { getPublicClient, isSupabaseConfigured } from "@/lib/supabase";
import {
  CATEGORIES, PRODUCTS, INDUSTRIES,
  type Category, type Product, type Industry,
} from "./catalogue";
import { CATEGORY_NAME_OVERRIDES, CATEGORY_SUMMARY_OVERRIDES, POWDER_DESIGNATIONS, PRODUCT_NAME_OVERRIDES } from "@/lib/powder-designations";

/**
 * Read layer for published catalogue content.
 *
 * Every accessor reads Supabase when it is configured and falls back to the seeded
 * catalogue otherwise, so the site builds before the database exists. The fallback
 * branches are temporary — see `catalogue.ts`.
 *
 * Wrapped in React `cache` so a page that needs the same category in its metadata
 * and its body queries once per request.
 */

export type { Category, Product, Industry };

const byOrder = <T extends { sortOrder: number; name: string }>(a: T, b: T) =>
  a.sortOrder - b.sortOrder || a.name.localeCompare(b.name);

/**
 * Normalise an embedded relation.
 *
 * PostgREST returns an embedded to-one relation as a bare object in some query
 * shapes and a single-element array in others, and the generated types reflect that
 * ambiguity. Collapsing both here keeps the call sites readable.
 */
function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

let warnedAboutFallback = false;

/**
 * Whether to read the build-time catalogue instead of the database.
 *
 * The seeded catalogue exists so the site builds before Supabase is provisioned.
 * That is a development convenience and nothing more — shipping it to production
 * would serve a snapshot frozen at build time while the admin's edits went
 * nowhere, silently and with no error anywhere to notice.
 *
 * So in production it is not a fallback at all: a missing configuration fails the
 * build. Better to not deploy than to deploy a site quietly disconnected from its
 * own database.
 */
function useFallback(): boolean {
  if (isSupabaseConfigured()) return false;

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Supabase is not configured. NEXT_PUBLIC_SUPABASE_URL and " +
        "NEXT_PUBLIC_SUPABASE_ANON_KEY are required for a production build. " +
        "The build-time catalogue fallback is development-only and must never " +
        "be served to buyers.",
    );
  }

  if (!warnedAboutFallback) {
    warnedAboutFallback = true;
    console.warn(
      "[data] Supabase not configured; reading the build-time catalogue. " +
        "Set NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local to read live data.",
    );
  }
  return true;
}

/**
 * Fail loudly when a query errors against a configured database.
 *
 * Previously every accessor swallowed the error and returned the seeded
 * catalogue, which meant a broken query, a missing table or a wrong RLS policy
 * all looked like a working site serving slightly stale content. That is exactly
 * the failure worth being noisy about.
 */
function assertQueryOk(table: string, error: { message: string } | null): void {
  if (!error) return;
  throw new Error(`[data] Query on "${table}" failed: ${error.message}`);
}

let warnedAboutUnreachable = false;

/** Whether an error is the database being unreachable rather than the query being wrong. */
function isConnectionFailure(message: string): boolean {
  // A paused project, a restore in progress or a gateway fault answers with an
  // HTML error page instead of PostgREST JSON, so the "error message" is a whole
  // document. A real database error is never one.
  if (/^s*(<!doctype|<html)/i.test(message)) return true;

  return /fetch failed|ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ECONNRESET|socket hang up|network|timeout/i.test(
    message,
  );
}

/**
 * Development only: keep the site running when the database cannot be reached.
 *
 * A project that has been deleted, paused or blocked by the network is a
 * configuration problem, not a bug in the query, and crashing every page over it
 * makes the rest of the site impossible to work on. A real query error — missing
 * table, wrong column, RLS refusal — still throws, because that is a bug worth
 * seeing immediately.
 *
 * Production never takes this branch. Serving a snapshot frozen at build time as
 * if it were live data is precisely the failure the rest of this module exists to
 * prevent, and an unreachable database is a deploy that should fail.
 */
function unreachableInDev(error: { message: string } | null): boolean {
  if (!error || process.env.NODE_ENV === "production") return false;
  if (!isConnectionFailure(error.message)) return false;

  if (!warnedAboutUnreachable) {
    warnedAboutUnreachable = true;
    console.warn(
      `[data] Supabase is unreachable (${error.message}); serving the build-time ` +
        "catalogue so the site still runs. Check that the project in " +
        "NEXT_PUBLIC_SUPABASE_URL still exists and is not paused.",
    );
  }
  return true;
}

// --- Corrections applied to every row, whatever its source ------------------

const fixCategory = <T extends Category>(c: T): T => ({
  ...c,
  name: CATEGORY_NAME_OVERRIDES[c.slug] ?? c.name,
  summary: CATEGORY_SUMMARY_OVERRIDES[c.slug] ?? c.summary,
});

/**
 * UNS numbers missing from the catalogue rows. N06007 is Hastelloy G. N06626 is
 * the number Special Metals publishes for INCONEL 625LCF, the grade sold as 626.
 */
const UNS_OVERRIDES: Record<string, string> = {
  "hastelloy-g": "N06007",
  "inconel-626": "N06626",
  // Punched cell strip is Nickel 201 in the company's strip catalogue.
  "nickel-strip-18650": "N02201",
  "nickel-strip-21700": "N02201",
  "nickel-strip-32650": "N02201",
  "nickel-strip-32700": "N02201",
};

/** Powder names and UNS numbers follow powder-designations.ts. */
const fixProduct = <T extends Product>(p: T): T => {
  const name = PRODUCT_NAME_OVERRIDES[p.slug] ?? p.name;
  const designation = POWDER_DESIGNATIONS[p.slug];
  return { ...p, name, uns: designation ? designation.uns : (UNS_OVERRIDES[p.slug] ?? p.uns) };
};

// --- Categories ------------------------------------------------------------

export const getCategories = cache(async (): Promise<Category[]> => {
  // Fallback rows carry no real edit history — updatedAt: null, so the sitemap
  // falls back to build time only for them, never fabricating a change date.
  const fallback = () =>
    [...CATEGORIES].sort(byOrder).map((c) => fixCategory({ ...c, updatedAt: null }));
  if (useFallback()) return fallback();
  const db = getPublicClient()!;

  const { data, error } = await db
    .from("product_categories")
    .select("name, slug, summary, sort_order, updated_at, parent:parent_id(slug)")
    .eq("status", "published");

  if (unreachableInDev(error)) return fallback();
  assertQueryOk("product_categories", error);

  return (data ?? [])
    .map((r) => ({
      name: r.name as string,
      slug: r.slug as string,
      summary: (r.summary as string) ?? "",
      parentSlug: one<{ slug: string }>(r.parent)?.slug ?? null,
      sortOrder: (r.sort_order as number) ?? 0,
      updatedAt: (r.updated_at as string) ?? null,
    }))
    .map(fixCategory)
    .sort(byOrder);
});

/** Top-level categories only — what the /products index and the nav render. */
export const getTopCategories = cache(async (): Promise<Category[]> => {
  const all = await getCategories();
  return all.filter((c) => c.parentSlug === null);
});

export const getCategory = cache(
  async (slug: string): Promise<Category | null> => {
    const all = await getCategories();
    return all.find((c) => c.slug === slug) ?? null;
  },
);

export const getSubcategories = cache(
  async (parentSlug: string): Promise<Category[]> => {
    const all = await getCategories();
    return all.filter((c) => c.parentSlug === parentSlug);
  },
);

// --- Products --------------------------------------------------------------

export const getProducts = cache(async (): Promise<Product[]> => {
  const fallback = () =>
    [...PRODUCTS].sort(byOrder).map((p) => fixProduct({ ...p, updatedAt: null }));
  if (useFallback()) return fallback();
  const db = getPublicClient()!;

  const { data, error } = await db
    .from("products")
    .select(
      "name, slug, grade_designation, uns_number, trademark_owner, sort_order, updated_at, category:category_id(slug)",
    )
    .eq("status", "published");

  if (unreachableInDev(error)) return fallback();
  assertQueryOk("products", error);

  return (data ?? [])
    .map((r) => ({
      name: r.name as string,
      slug: r.slug as string,
      grade: (r.grade_designation as string) ?? null,
      uns: (r.uns_number as string) ?? null,
      trademarkOwner: (r.trademark_owner as string) ?? null,
      categorySlug: one<{ slug: string }>(r.category)?.slug ?? "",
      sortOrder: (r.sort_order as number) ?? 0,
      updatedAt: (r.updated_at as string) ?? null,
    }))
    .map(fixProduct)
    .sort(byOrder);
});

/**
 * Products in a category, including those in its sub-categories.
 *
 * Without the descendant roll-up, /products/nickel-alloys would render empty because
 * every nickel alloy actually hangs off Inconel, Incoloy, Monel, Hastelloy or Nimonic.
 */
export const getProductsByCategory = cache(
  async (slug: string): Promise<Product[]> => {
    const [products, subcategories] = await Promise.all([
      getProducts(),
      getSubcategories(slug),
    ]);
    const slugs = new Set([slug, ...subcategories.map((c) => c.slug)]);
    return products.filter((p) => slugs.has(p.categorySlug));
  },
);

export const getProduct = cache(
  async (slug: string): Promise<Product | null> => {
    const all = await getProducts();
    return all.find((p) => p.slug === slug) ?? null;
  },
);

export const getFeaturedProducts = cache(
  async (limit = 8): Promise<Product[]> => {
    const all = await getProducts();
    // One representative grade per top-level family, so the homepage shows breadth
    // rather than eight variants of the same alloy.
    const seen = new Set<string>();
    const picks: Product[] = [];
    for (const p of all) {
      const family = p.categorySlug;
      if (seen.has(family)) continue;
      seen.add(family);
      picks.push(p);
      if (picks.length >= limit) break;
    }
    return picks;
  },
);

// --- Industries ------------------------------------------------------------

export const getIndustries = cache(async (): Promise<Industry[]> => {
  const fallback = () =>
    [...INDUSTRIES].sort(byOrder).map((i) => ({ ...i, updatedAt: null }));
  if (useFallback()) return fallback();
  const db = getPublicClient()!;

  const { data, error } = await db
    .from("industries")
    .select("name, slug, summary, sort_order, updated_at")
    .eq("status", "published");

  if (unreachableInDev(error)) return fallback();
  assertQueryOk("industries", error);

  return (data ?? [])
    .map((r) => ({
      name: r.name as string,
      slug: r.slug as string,
      summary: (r.summary as string) ?? "",
      sortOrder: (r.sort_order as number) ?? 0,
      updatedAt: (r.updated_at as string) ?? null,
    }))
    .sort(byOrder);
});

export const getIndustry = cache(
  async (slug: string): Promise<Industry | null> => {
    const all = await getIndustries();
    return all.find((i) => i.slug === slug) ?? null;
  },
);

// --- Helpers ---------------------------------------------------------------

/** The canonical URL path for a product, which always nests under its category. */
export function productPath(product: Product): string {
  return `/products/${product.categorySlug}/${product.slug}`;
}

/**
 * Trademark owners referenced by the currently published catalogue.
 *
 * Drives the footer disclaimer, so it lists only marks actually in use rather than
 * a hardcoded block that could go stale.
 */
export const getTrademarkOwners = cache(async (): Promise<string[]> => {
  const products = await getProducts();
  return [
    ...new Set(
      products
        .map((p) => p.trademarkOwner)
        .filter((o): o is string => Boolean(o)),
    ),
  ].sort();
});
