/**
 * IndexNow: tell Bing (and the other engines that share it) which pages changed.
 *
 * publish-pages.mjs calls this around each production publish. To send every
 * page again by hand, after a build:
 *
 *   node scripts/indexnow.mjs
 *
 * The key is not a secret. The protocol proves ownership by reading it from the
 * site itself, at public/<key>.txt.
 *
 * Only changed pages are sent. Each publish carries indexnow-pages.json, a
 * fingerprint of what every page says; the one already live is compared with the
 * new one. Styling and script changes do not alter a fingerprint.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const KEY = "03bb8fe9d6c89b06b860d2637f324df1";
const HOST = "www.ramanisteel.com";
const ORIGIN = `https://${HOST}`;
const MANIFEST = "indexnow-pages.json";

/** Only the production build writes a CNAME for the real domain. */
export const isProduction = (dir) =>
  existsSync(join(dir, "CNAME")) && readFileSync(join(dir, "CNAME"), "utf8").trim() === HOST;

function fingerprint(html) {
  const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "";
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
  const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? html;
  const said = main
    .replace(/<script[\s\S]*?<\/script>/g, "")
    // Keep what a reader gets (links, pictures, their descriptions), drop the rest.
    .replace(/<(\w+)([^>]*)>/g, (_, tag, attributes) =>
      `<${tag}${(attributes.match(/ (?:href|src|alt)="[^"]*"/g) ?? []).join("")}>`);
  return createHash("sha1").update(`${title}\n${description}\n${said}`).digest("hex").slice(0, 16);
}

/** Fingerprint every page the sitemap lists, and put the manifest in the output. */
export function writeManifest(dir) {
  const sitemap = readFileSync(join(dir, "sitemap.xml"), "utf8");
  const pages = {};
  for (const [, url] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const path = new URL(url).pathname.replace(/^\/|\/$/g, "");
    const file = [join(dir, path, "index.html"), join(dir, `${path || "index"}.html`)].find(existsSync);
    if (file) pages[url] = fingerprint(readFileSync(file, "utf8"));
  }
  writeFileSync(join(dir, MANIFEST), JSON.stringify(pages));
  return pages;
}

/** The manifest now on the live site; empty before the first publish that has one. */
export async function liveManifest() {
  try {
    const response = await fetch(`${ORIGIN}/${MANIFEST}?t=${Date.now()}`);
    return response.ok ? await response.json() : {};
  } catch {
    return {};
  }
}

/** New, changed and withdrawn pages. */
export const changedUrls = (before, after) =>
  [...new Set([...Object.keys(before), ...Object.keys(after)])].filter((url) => before[url] !== after[url]);

/** Wait until the live site serves this publish, so a crawler does not fetch the old page. */
export async function waitUntilLive(pages, minutes = 5) {
  const wanted = JSON.stringify(pages);
  const until = Date.now() + minutes * 60_000;
  while (Date.now() < until) {
    if (JSON.stringify(await liveManifest()) === wanted) return true;
    await new Promise((done) => setTimeout(done, 10_000));
  }
  return false;
}

export async function submit(urlList) {
  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${ORIGIN}/${KEY}.txt`, urlList }),
  });
  // 200 is received; 202 is received while the key is still being checked.
  if (response.status !== 200 && response.status !== 202) {
    throw new Error(`IndexNow answered ${response.status} ${await response.text()}`);
  }
  return response.status;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = resolve(process.env.PAGES_SOURCE_DIR ?? "out");
  if (!isProduction(dir)) throw new Error("run a production build first");
  const urls = Object.keys(writeManifest(dir));
  console.log(`IndexNow: sent ${urls.length} pages (HTTP ${await submit(urls)})`);
}
