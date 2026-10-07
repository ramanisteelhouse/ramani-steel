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
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { LEGACY_REDIRECTS } from "../src/lib/redirects.ts";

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
console.log(`  forms: ${env.NEXT_PUBLIC_STATIC_FORMS === "1" ? "live (submit to the database)" : "phone/email panel"}`);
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
    : `# Ramani Steel House — published site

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
    writeFileSync(
      file,
      `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Moved — Ramani Steel House</title>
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

console.log("\nDone. The folder to publish is: out/\n");
