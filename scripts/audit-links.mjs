/**
 * Link and asset audit of a built static site.
 *
 *   node scripts/audit-links.mjs [out-dir] [base-path]      # default: out/, no base path
 *   node scripts/audit-links.mjs out /ramani-steel-preview   # the review copy
 *
 * Every internal href and src in the built HTML must resolve to a file in the
 * output, and the deployment base path must appear once, never twice. Also checks
 * what a static host cannot fix after the fact: that every sitemap URL has a page,
 * that every page is in the sitemap, that srcset candidates exist, and that no page
 * links to http:// or to a URL without the trailing slash GitHub Pages redirects
 * from. Exits non-zero on any problem so it can gate a deploy.
 *
 * On Windows under Git Bash, pass the base path with MSYS_NO_PATHCONV=1, or the
 * leading slash is rewritten into a drive path.
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? "out");
const base = (process.argv[3] ?? "").replace(/\/$/, "");

const walk = (d) =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)],
  );
const rel = (f) => path.relative(root, f).split(path.sep).join("/");

const files = walk(root);
const pages = files.filter((f) => f.endsWith(".html"));

const exists = (urlPath) => {
  let p = decodeURIComponent(urlPath.split("#")[0].split("?")[0]);
  if (base && p.startsWith(base)) p = p.slice(base.length);
  if (p === "" || p === "/") return true;
  const full = path.join(root, p);
  if (fs.existsSync(full) && fs.statSync(full).isFile()) return true;
  if (fs.existsSync(path.join(full, "index.html"))) return true;
  return fs.existsSync(full + ".html");
};

const problems = [];
const add = (kind, detail) => problems.push(`${kind}: ${detail}`);

const broken = new Map();
const doubled = new Set();
const checked = new Set();

for (const page of pages) {
  const html = fs.readFileSync(page, "utf8");
  const name = rel(page);
  if (base && html.includes(base + base)) doubled.add(name);

  // href and src
  for (const m of html.matchAll(/(?:href|src)="(\/[^"#?][^"]*)"/g)) {
    const ref = m[1];
    if (ref.startsWith("//")) continue;
    if (!exists(ref)) broken.set(ref, (broken.get(ref) ?? new Set()).add(name));
    checked.add(ref);
  }
  // srcset candidates: "url 640w, url 750w"
  for (const m of html.matchAll(/srcSet="([^"]+)"|srcset="([^"]+)"/g)) {
    for (const part of (m[1] ?? m[2]).split(",")) {
      const url = part.trim().split(/\s+/)[0];
      if (url.startsWith("/") && !url.startsWith("//") && !exists(url)) {
        broken.set(url, (broken.get(url) ?? new Set()).add(name));
      }
    }
  }
  // A "#name" link with nothing of that name on the page is a button that does nothing.
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const anchor of new Set([...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]))) {
    if (!ids.has(anchor)) add("missing anchor", `${name} -> #${anchor}`);
  }
  for (const m of html.matchAll(/href="(http:\/\/[^"]+)"/g)) add("insecure link", `${name} -> ${m[1]}`);
  for (const m of html.matchAll(/href="(\/[^"#?]*)"/g)) {
    const p = m[1];
    if (!p.endsWith("/") && !/\.[a-z0-9]+$/i.test(p) && !p.startsWith("//")) add("no trailing slash", `${name} -> ${p}`);
  }
}

for (const [target, from] of broken) add("broken", `${target} (from ${from.size} page(s), e.g. ${[...from][0]})`);
for (const d of doubled) add("doubled base path", d);

// Sitemap against the pages actually built.
const sitemapFile = path.join(root, "sitemap.xml");
if (fs.existsSync(sitemapFile)) {
  const sm = fs.readFileSync(sitemapFile, "utf8");
  const urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  const strip = (p) => (base && p.startsWith(base) ? p.slice(base.length) : p) || "/";
  const inMap = new Set(urls.map(strip));
  for (const u of urls) if (!exists(u)) add("sitemap URL has no page", u);
  for (const f of pages.filter((p) => p.endsWith("index.html"))) {
    const p = "/" + rel(f).replace(/index\.html$/, "");
    if (/404|_not-found/.test(p)) continue;
    if (p === "/search/") continue; // noindex on purpose, so kept out of the sitemap
    const html = fs.readFileSync(f, "utf8");
    if (html.includes('http-equiv="refresh"')) continue; // redirect stubs
    if (!inMap.has(p === "//" ? "/" : p)) add("page missing from sitemap", p);
  }
} else {
  add("missing", "sitemap.xml");
}

console.log(`\nLink audit of ${root}${base ? ` (base ${base})` : ""}`);
console.log(`${pages.length} pages, ${checked.size} distinct internal targets checked`);
console.log(`\nPROBLEMS: ${problems.length}`);
problems.slice(0, 40).forEach((p) => console.log("  ✗ " + p));
if (problems.length > 40) console.log(`  … and ${problems.length - 40} more`);
process.exit(problems.length ? 1 : 0);
