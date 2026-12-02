/**
 * The full-text search index: the visible text of every published page.
 *
 * Run by build-static.mjs after the export, because only the built HTML holds every
 * word a visitor can actually read. Writes out/search-text.json for the live site
 * and a copy to public/search-text.json (not committed) so `npm run dev` has it too,
 * as of the last build.
 *
 * Skipped: pages marked noindex, the 404 page, and the stubs that redirect old URLs.
 * Only the text inside <main> is taken, so menus and the footer do not make every
 * page match every word.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decode(text) {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/gi, (m, name) => ENTITIES[name.toLowerCase()] ?? m);
}

function visibleText(html) {
  const main = /<main[\s>][\s\S]*<\/main>/i.exec(html)?.[0];
  if (!main) return "";
  return decode(
    main
      .replace(/<(script|style|svg|template|noscript)[\s>][\s\S]*?<\/\1>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, "")
      // Subscripts join their neighbours ("Al<sub>2</sub>O<sub>3</sub>" stays one word)...
      .replace(/<\/?(sub|sup)(\s[^>]*)?>/gi, "")
      // ...every other tag separates words.
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

export function writeSearchText(outDir, publicDir) {
  const pages = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== "_next" && entry.name !== "404") walk(full);
        continue;
      }
      if (entry.name !== "index.html") continue;
      const html = readFileSync(full, "utf8");
      if (/<meta name="robots" content="[^"]*noindex/i.test(html) && process.env.NEXT_PUBLIC_NOINDEX !== "1") continue;
      const text = visibleText(html);
      if (!text) continue;
      const path = relative(outDir, dir).split(sep).join("/");
      const title = decode(/<title>([^<]*)<\/title>/i.exec(html)?.[1] ?? path).split(" | ")[0];
      pages.push({ h: path ? `/${path}/` : "/", n: title, x: text });
    }
  };
  walk(outDir);
  pages.sort((a, b) => a.h.localeCompare(b.h));
  const json = JSON.stringify(pages);
  writeFileSync(join(outDir, "search-text.json"), json);
  writeFileSync(join(publicDir, "search-text.json"), json);
  return { pages: pages.length, kb: Math.round(json.length / 1024) };
}
