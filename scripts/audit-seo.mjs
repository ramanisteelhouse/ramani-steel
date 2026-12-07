/**
 * On-page SEO audit of a built static site.
 *
 *   node scripts/audit-seo.mjs [out-dir]        # default: out/
 *
 * Reads the built HTML — what a crawler actually receives — and checks each page
 * for the things that decide whether it can rank and be quoted: one H1, a unique
 * title and description of a sensible length, a canonical that matches the page,
 * share-card tags, structured data that parses, alt text, heading order and
 * enough text to be worth indexing. It also reports duplicates across the site.
 *
 * It exits non-zero on any ERROR so it can gate a deploy; warnings are advice.
 *
 * Regex-based on purpose: the markup is generated and regular, and a parser
 * dependency would be more to maintain than the checks are worth.
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? "out");
const BRAND_SUFFIX = " | Ramani Steel House";

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)],
  );
}

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const strip = (html) => decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const attr = (tag, name) => (tag.match(new RegExp(name + '="([^"]*)"', "i")) || [])[1];

const pages = walk(root)
  // The 404 pages are noindex by design and carry no canonical or share tags.
  .filter((f) => !/[\\/](404|_not-found)[\\/]|[\\/]404\.html$/.test(f))
  // The search page is noindex by design: every query is a duplicate view of the same content.
  .filter((f) => !/[\\/]search[\\/]index\.html$/.test(f))
  .filter((f) => f.endsWith("index.html") || f.endsWith(".html"))
  .map((file) => ({ file, rel: path.relative(root, file).replace(/\\/g, "/"), html: fs.readFileSync(file, "utf8") }))
  // Redirect stubs for old URLs are not content pages.
  .filter((p) => !p.html.includes('http-equiv="refresh"'))
  // Legacy copies of real pages (contact.html and similar) are noindex and carry the
  // slash URL's canonical. They are alternates, so the duplicate checks skip them.
  .filter((p) => !/<meta name="robots" content="[^"]*noindex/.test(p.html));

const errors = [];
const warnings = [];
const err = (rel, msg) => errors.push(`${rel}: ${msg}`);
const warn = (rel, msg) => warnings.push(`${rel}: ${msg}`);

const titles = new Map();
const descriptions = new Map();
const h1s = new Map();
const add = (map, key, rel) => map.set(key, [...(map.get(key) ?? []), rel]);

let wordTotal = 0;

for (const { rel, html } of pages) {
  const name = rel === "index.html" ? "/" : "/" + rel.replace(/index\.html$/, "");

  // --- title -----------------------------------------------------------------
  const title = decode((html.match(/<title>([^<]*)<\/title>/) || [])[1] ?? "");
  if (!title) err(name, "missing <title>");
  else {
    const bare = title.endsWith(BRAND_SUFFIX) ? title.slice(0, -BRAND_SUFFIX.length) : title;
    if (title.length > 60) warn(name, `title is ${title.length} chars (about 60 shown in results): "${title}"`);
    if (bare.length < 20) warn(name, `title is short (${bare.length}): "${bare}"`);
    add(titles, title, name);
  }

  // --- description -----------------------------------------------------------
  const descTag = (html.match(/<meta name="description"[^>]*>/) || [])[0];
  const desc = descTag ? decode(attr(descTag, "content") ?? "") : "";
  if (!desc) err(name, "missing meta description");
  else {
    if (desc.length > 165) warn(name, `description is ${desc.length} chars (160 shown)`);
    if (desc.length < 70) warn(name, `description is short (${desc.length})`);
    add(descriptions, desc, name);
  }

  // --- H1 --------------------------------------------------------------------
  const h1List = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => strip(m[1]));
  if (h1List.length !== 1) err(name, `expected exactly one <h1>, found ${h1List.length}`);
  if (h1List[0]) add(h1s, h1List[0], name);

  // --- canonical / robots / share tags ---------------------------------------
  const canonical = attr((html.match(/<link rel="canonical"[^>]*>/) || [""])[0], "href");
  if (!canonical) err(name, "missing canonical");
  else if (!canonical.endsWith("/") && !/\.[a-z0-9]+$/i.test(canonical)) {
    warn(name, `canonical lacks the trailing slash GitHub Pages redirects to: ${canonical}`);
  }
  const robots = attr((html.match(/<meta name="robots"[^>]*>/) || [""])[0], "content") ?? "";
  if (/noindex/.test(robots)) warn(name, `noindex (${robots}) — expected only on the review copy`);
  if (!/property="og:image"/.test(html)) err(name, "missing og:image");
  if (!/property="og:title"/.test(html)) err(name, "missing og:title");
  if (!/name="twitter:card"/.test(html)) warn(name, "missing twitter:card");
  if (!/<html[^>]*lang="/.test(html)) err(name, "missing html lang");
  if (!/name="viewport"/.test(html)) err(name, "missing viewport meta");

  // --- structured data -------------------------------------------------------
  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const types = new Set();
  for (const raw of blocks) {
    try {
      const json = JSON.parse(raw);
      const nodes = Array.isArray(json["@graph"]) ? json["@graph"] : [json];
      for (const n of nodes) types.add(n["@type"]);
    } catch (e) {
      err(name, `JSON-LD does not parse: ${e.message}`);
    }
  }
  if (blocks.length === 0) warn(name, "no JSON-LD");
  if (name !== "/" && !types.has("BreadcrumbList") && !/^\/(privacy|terms|cookies)\//.test(name)) {
    warn(name, "no BreadcrumbList");
  }
  const visibleFaq = (html.match(/<dt\b/g) || []).length;
  if (types.has("FAQPage") && visibleFaq === 0) err(name, "FAQPage schema without a visible FAQ (against Google's rules)");

  // --- images ----------------------------------------------------------------
  for (const tag of html.matchAll(/<img\b[^>]*>/g)) {
    const t = tag[0];
    const alt = attr(t, "alt");
    if (alt === undefined) err(name, `image without alt: ${(attr(t, "src") ?? "").slice(-60)}`);
    else if (alt.trim() === "" && !/aria-hidden="true"/.test(t)) warn(name, `empty alt on a non-decorative image: ${(attr(t, "src") ?? "").slice(-60)}`);
  }

  // --- headings --------------------------------------------------------------
  const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
  for (let i = 1; i < levels.length; i++) {
    if (levels[i] - levels[i - 1] > 1) {
      warn(name, `heading level jumps h${levels[i - 1]} -> h${levels[i]}`);
      break;
    }
  }

  // --- links and text --------------------------------------------------------
  for (const a of html.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)) {
    if (strip(a[2]) === "" && !/aria-label=/.test(a[0]) && !/<img/.test(a[2])) {
      warn(name, `link with no text or label: ${a[1]}`);
      break;
    }
  }

  const body = (html.match(/<main[\s\S]*<\/main>/) || [html])[0].replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "");
  const words = strip(body).split(" ").filter(Boolean).length;
  wordTotal += words;
  if (words < 250 && !/^\/(privacy|terms|cookies)\//.test(name)) warn(name, `thin content: ${words} words in <main>`);
}

for (const [map, label] of [[titles, "title"], [descriptions, "meta description"], [h1s, "H1"]]) {
  for (const [value, where] of map) {
    if (where.length > 1) err(where[0], `duplicate ${label} on ${where.length} pages (${where.slice(0, 4).join(", ")}): "${value.slice(0, 80)}"`);
  }
}

console.log(`\nSEO audit of ${root}`);
console.log(`${pages.length} pages, ${Math.round(wordTotal / pages.length)} words per page on average`);
console.log(`\nERRORS: ${errors.length}`);
errors.slice(0, 40).forEach((e) => console.log("  ✗ " + e));
if (errors.length > 40) console.log(`  … and ${errors.length - 40} more`);

// Group warnings by kind so a pattern is visible rather than 134 near-identical lines.
const kinds = new Map();
for (const w of warnings) {
  const kind = w.replace(/^[^:]*: /, "").replace(/[0-9]+/g, "N").replace(/:.*$/, "").slice(0, 70);
  kinds.set(kind, [...(kinds.get(kind) ?? []), w]);
}
console.log(`\nWARNINGS: ${warnings.length} (${kinds.size} kinds)`);
for (const [kind, list] of kinds) {
  console.log(`  ! ${kind}  × ${list.length}`);
  list.slice(0, 14).forEach((w) => console.log("      " + w.slice(0, 170)));
}
process.exit(errors.length ? 1 : 0);
