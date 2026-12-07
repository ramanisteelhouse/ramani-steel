/**
 * Build the site as plain files for GitHub Pages.
 *
 *   node scripts/build-static.mjs production    # the live site, on your own domain
 *   node scripts/build-static.mjs preview       # the hidden review copy on github.io
 *
 * Output is the `out/` folder, and `out/` is the whole deployment: nothing else is
 * needed on the host. Next produces the pages; this script adds the few things a
 * static host cannot do on its own:
 *
 *  - CNAME, which tells GitHub Pages which domain the site answers to.
 *  - .nojekyll, without which GitHub Pages ignores every folder starting with "_"
 *    — and every JavaScript and CSS file Next writes lives in _next/.
 *  - A stub page for each old URL on the previous ramanisteel.com. A static host
 *    cannot send a 301, so each stub is an instant redirect that also names the
 *    new address as its canonical, which is what search engines follow.
 *
 * It exists as a script, not a pile of shell variables in package.json, so the
 * same command behaves identically on Windows, on a Mac and on GitHub's servers.
 */
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import nextEnv from "@next/env";

import { LEGACY_REDIRECTS } from "../src/lib/redirects.ts";
import { cloudflareHeadersFile } from "../src/lib/security-headers.ts";
import { writeSearchText } from "./build-search-text.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const mode = process.argv[2] ?? "production";
if (!["production", "preview"].includes(mode)) {
  console.error(`Unknown mode "${mode}". Use "production" or "preview".`);
  process.exit(1);
}

const PREVIEW_SITE = "https://ramanisteelhouse.github.io/ramani-steel-preview";
const PREVIEW_BASE = "ramani-steel-preview";

const env = { ...process.env, NEXT_PUBLIC_STATIC_EXPORT: "1" };

if (mode === "preview") {
  env.NEXT_PUBLIC_NOINDEX = "1";
  env.NEXT_PUBLIC_BASE_PATH = PREVIEW_BASE;
  env.NEXT_PUBLIC_SITE_URL = PREVIEW_SITE;
} else {
  // The live site is indexable and sits at the root of its own domain.
  delete env.NEXT_PUBLIC_NOINDEX;
  delete env.NEXT_PUBLIC_BASE_PATH;
  env.NEXT_PUBLIC_SITE_URL ||= "https://www.ramanisteel.com";
}

const siteUrl = new URL(env.NEXT_PUBLIC_SITE_URL);
console.log(`\nBuilding ${mode} → ${siteUrl.origin}${siteUrl.pathname === "/" ? "" : siteUrl.pathname}`);
// next build also reads .env.local and friends, so read them too before saying what it
// will see. `env` was copied above, so this does not change what is passed to the build.
const { combinedEnv } = nextEnv.loadEnvConfig(root, false, { info: () => {}, error: console.error });
const formsLive = (env.NEXT_PUBLIC_STATIC_FORMS ?? combinedEnv.NEXT_PUBLIC_STATIC_FORMS) === "1";
console.log(`  forms: ${formsLive ? "live (submit to the database)" : "phone/email panel"}`);
console.log(`  search engines: ${env.NEXT_PUBLIC_NOINDEX === "1" ? "blocked (preview)" : "allowed"}\n`);

rmSync(join(root, "out"), { recursive: true, force: true });

const nextBin = join(root, "node_modules", "next", "dist", "bin", "next");
const build = spawnSync(process.execPath, [nextBin, "build"], { cwd: root, env, stdio: "inherit" });
if (build.status !== 0) {
  console.error("\nnext build failed — nothing was published.");
  process.exit(build.status ?? 1);
}

const out = join(root, "out");
if (!existsSync(join(out, "index.html"))) {
  console.error("\nBuild finished but out/index.html is missing — refusing to continue.");
  process.exit(1);
}

writeFileSync(join(out, ".nojekyll"), "");

/**
 * Route payloads for client-side navigation.
 *
 * Next's router prefetches each page's data as <route>/__next.<segments>.__PAGE__.txt,
 * a flat file name. The export writes the same payload one directory deeper:
 * <route>/__next.<segment>/__PAGE__.txt (and ./$d$category/__PAGE__.txt for dynamic
 * segments). A static host serves files by path, so the router's request is a 404
 * for every link on every page: a console error per link, a failed prefetch, and a
 * full page load instead of a client-side navigation. Copy each nested file to the
 * flat name the router asks for. The originals are left in place.
 */
function addFlatRouterPayloads(dir) {
  let added = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith("__next.")) {
      const walk = (d, prefix) => {
        for (const e of readdirSync(d, { withFileTypes: true })) {
          if (e.isDirectory()) walk(join(d, e.name), `${prefix}.${e.name}`);
          else {
            const flat = join(dir, `${prefix}.${e.name}`);
            if (!existsSync(flat)) {
              cpSync(join(d, e.name), flat);
              added++;
            }
          }
        }
      };
      walk(full, entry.name);
    } else {
      added += addFlatRouterPayloads(full);
    }
  }
  return added;
}
console.log(`  added ${addFlatRouterPayloads(out)} flat router payload files`);

// The published repository is generated output only; say so where a visitor to
// the repository will see it, so nobody edits it by hand and loses the change at
// the next deploy.
writeFileSync(
  join(out, "README.md"),
  mode === "preview"
    ? `# Ramani Steel House — review copy

Generated output of the Ramani Steel House website, published for review on
GitHub Pages. The source repository is private and this repository is rebuilt
automatically from it — do not edit files here.

This is a **review copy**, not the live site: every page is \`noindex, nofollow\`
and \`robots.txt\` disallows all crawlers, so it cannot compete with the real
domain in search results.
`
    : `# Ramani Steel House: published site

Generated output, published to ${siteUrl.origin}. The source repository is private
and this repository is rebuilt automatically from it — do not edit files here;
the next deploy would overwrite them.
`,
);

if (mode === "production") {
  writeFileSync(join(out, "CNAME"), `${siteUrl.hostname}\n`);

  // Old ramanisteel.com URLs. "/index.html" is skipped: it would overwrite the
  // real homepage, and the homepage's own canonical already covers it.
  let stubs = 0;
  for (const rule of LEGACY_REDIRECTS) {
    if (rule.source === "/index.html") continue;

    const target = new URL(rule.destination.replace(/\/?$/, "/"), siteUrl).toString();
    const file = join(out, rule.source.replace(/^\//, ""));
    mkdirSync(dirname(file), { recursive: true });

    // GitHub Pages serves out/contact.html for the bare URL /contact as well as for
    // /contact.html. Where a real page folder has the same name (contact/, about/,
    // quality/), a stub there hides the page behind a "Moved" redirect, and Search
    // Console reports the bare URL as a page with a redirect. Copy the real page
    // instead: its canonical already names the slash URL, so the copy adds no
    // competing address.
    const realPage = join(out, rule.source.replace(/\.html$/, "").replace(/^\//, ""), "index.html");
    if (existsSync(realPage)) {
      // Served but not indexed: the slash URL is the one that ranks.
      const robots = '<meta name="robots" content="noindex, follow"/>';
      const html = readFileSync(realPage, "utf8");
      writeFileSync(
        file,
        /<meta name="robots"[^>]*>/.test(html)
          ? html.replace(/<meta name="robots"[^>]*>/, robots)
          : html.replace("<head>", `<head>${robots}`),
      );
      stubs++;
      continue;
    }

    writeFileSync(
      file,
      `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Moved | Ramani Steel House</title>
<link rel="canonical" href="${target}">
<meta http-equiv="refresh" content="0; url=${target}">
<script>location.replace(${JSON.stringify(target)});</script>
</head>
<body><p>This page has moved to <a href="${target}">${target}</a>.</p></body>
</html>
`,
    );
    stubs++;
  }
  console.log(`  wrote CNAME (${siteUrl.hostname}) and ${stubs} legacy redirect pages`);
}

/**
 * Security headers for Cloudflare Pages (_headers).
 *
 * GitHub Pages ignores this file (it is only served as a plain file there); Cloudflare
 * Pages reads it and adds the headers to every response. The Content-Security-Policy
 * must allow the database the enquiry form posts to, so the address is read from the
 * built JavaScript itself — what the form really calls — rather than from a setting
 * that could drift from it.
 */
function findSupabaseOrigins(dir, found = new Set()) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) findSupabaseOrigins(full, found);
    else if (entry.name.endsWith(".js")) {
      for (const m of readFileSync(full, "utf8").matchAll(/https:\/\/[a-z0-9-]+\.supabase\.co/g)) found.add(m[0]);
    }
  }
  return found;
}
const supabaseOrigins = [...findSupabaseOrigins(join(out, "_next", "static"))];
if (supabaseOrigins.length > 1) {
  console.error(`\nThe built JavaScript names more than one database: ${supabaseOrigins.join(", ")}. Refusing to guess which the CSP should allow.`);
  process.exit(1);
}
if (supabaseOrigins.length === 0) {
  console.warn("\n  WARNING: no database address found in the build; _headers will allow any *.supabase.co. The enquiry forms are probably not wired up.");
}
writeFileSync(join(out, "_headers"), cloudflareHeadersFile({ supabaseOrigin: supabaseOrigins[0] }));
console.log(`  wrote _headers (connect-src: ${supabaseOrigins[0] ?? "https://*.supabase.co"})`);

const searchText = writeSearchText(out, join(root, "public"));
console.log(`  wrote search-text.json (${searchText.pages} pages, ${searchText.kb} KB before compression)`);

console.log("\nDone. The folder to publish is: out/\n");
