/**
 * Publish the built site (out/) to the GitHub repository that serves it.
 *
 *   PAGES_DEPLOY_TOKEN=... node scripts/publish-pages.mjs <owner/repo>
 *
 * Why a separate repository at all: GitHub Pages serves a private repository only
 * on a paid plan, and this one is private because it holds internal business
 * documents. The built site is public by nature, so it goes to its own public
 * repository, and nothing but built files ever goes there.
 *
 * This script is the only thing that pushes to it, and it is written so that the
 * mistake it guards against cannot happen quietly. Once before, a rebuild deleted
 * a publish folder's .git directory, and the next `git push` fell through to the
 * enclosing project repository and sent the private source to the public repo.
 * So here:
 *
 *  - The commit is assembled in a fresh temporary directory, outside this
 *    project, with its own `git init`. There is no parent repository to fall
 *    back to.
 *  - It checks that directory has its own .git before every git command that
 *    matters, and aborts if not.
 *  - It refuses to publish if the output contains anything shaped like source or
 *    secrets (.ts/.tsx, .env, the internal requirements document).
 *
 * The token is read from the environment and is never printed or written to disk;
 * it lives only in the process and in the push URL, and is scrubbed from any
 * output.
 */
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { changedUrls, isProduction, liveManifest, submit, waitUntilLive, writeManifest } from "./indexnow.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const target = process.argv[2];
const token = process.env.PAGES_DEPLOY_TOKEN;
const sourceDir = resolve(root, process.env.PAGES_SOURCE_DIR ?? "out");

function fail(message) {
  console.error(`\npublish-pages: ${message}\n`);
  process.exit(1);
}

if (!target || !/^[\w.-]+\/[\w.-]+$/.test(target)) {
  fail('usage: node scripts/publish-pages.mjs <owner/repo>   e.g. "ramanisteelhouse/ramani-steel-preview"');
}
// With no token, fall back to the git credential helper (the stored login for the
// owner account), which is how the source repository is pushed too. The safety
// behaviour below is identical either way.
const owner = target?.split("/")[0];
if (!existsSync(join(sourceDir, "index.html"))) {
  fail(`${sourceDir}/index.html not found — run the build first.`);
}

// --- Refuse anything that does not belong in a public repository ------------
const FORBIDDEN = [/\.tsx?$/i, /(^|[\\/])\.env/i, /BUSINESS_REQUIREMENTS/i, /SEO_STRATEGY/i, /\.pem$/i];
function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}
const files = walk(sourceDir);
const offenders = files.filter((f) => FORBIDDEN.some((re) => re.test(f)));
if (offenders.length) {
  fail(`refusing to publish — these files must never go to a public repository:\n  ${offenders.slice(0, 8).join("\n  ")}`);
}

// --- Note what is live now, so IndexNow hears only about what changes --------
const notify = isProduction(sourceDir);
const before = notify ? await liveManifest() : {};
const after = notify ? writeManifest(sourceDir) : {};

// --- Assemble the commit in a directory that has no parent repository -------
const work = mkdtempSync(join(tmpdir(), "rsh-pages-"));
const scrub = (text) => (token ? String(text).split(token).join("***") : String(text));

function git(args, { allowFail = false } = {}) {
  if (!existsSync(join(work, ".git"))) {
    fail("the publish directory lost its .git — aborting before git can resolve to another repository.");
  }
  const result = spawnSync("git", args, { cwd: work, encoding: "utf8" });
  if (result.status !== 0 && !allowFail) {
    fail(`git ${scrub(args[0])} failed:\n${scrub(result.stderr || result.stdout)}`);
  }
  return result;
}

try {
  cpSync(sourceDir, work, { recursive: true });

  const init = spawnSync("git", ["init", "-q", "-b", "main"], { cwd: work, encoding: "utf8" });
  if (init.status !== 0) fail(`git init failed:\n${init.stderr}`);

  const authorName = process.env.GIT_AUTHOR_NAME || "Ramani Steel House deploy";
  const authorEmail = process.env.GIT_AUTHOR_EMAIL || "deploy@ramanisteel.com";
  git(["config", "user.name", authorName]);
  git(["config", "user.email", authorEmail]);
  git(["config", "core.autocrlf", "false"]); // never rewrite line endings in built files
  git(["add", "-A"]);

  const staged = git(["diff", "--cached", "--name-only"]).stdout.split("\n").filter(Boolean);
  if (staged.length === 0) fail("nothing to commit.");
  if (!staged.includes("index.html")) fail("index.html is not in the commit — refusing to publish.");

  const stamp = new Date().toISOString().replace("T", " ").slice(0, 16);
  git(["commit", "-q", "-m", `Deploy ${stamp} UTC (${staged.length} files)`]);

  // Force-push: this repository is output only, and each deploy replaces the last
  // in full, so there is no history worth merging and no one else commits to it.
  const url = token
    ? `https://x-access-token:${token}@github.com/${target}.git`
    : `https://${owner}@github.com/${target}.git`;
  const push = git(["push", "--force", url, "HEAD:main"], { allowFail: true });
  if (push.status !== 0) {
    fail(`push to ${target} failed:\n${scrub(push.stderr)}\n(Check the token, or the stored GitHub login, has write access to that repository.)`);
  }

  console.log(`\nPublished ${staged.length} files to https://github.com/${target}`);
} finally {
  rmSync(work, { recursive: true, force: true });
}

// --- Tell search engines. The site is already published, so never fail here --
if (notify) {
  const urls = changedUrls(before, after);
  try {
    if (!urls.length) console.log("IndexNow: no page changed, nothing sent.");
    else if (!(await waitUntilLive(after))) console.warn("IndexNow: the live site has not updated yet, nothing sent. Later: node scripts/indexnow.mjs");
    else console.log(`IndexNow: sent ${urls.length} changed pages (HTTP ${await submit(urls)})`);
  } catch (error) {
    console.warn(`IndexNow: ${error.message}. The site is published. Retry: node scripts/indexnow.mjs`);
  }
}
