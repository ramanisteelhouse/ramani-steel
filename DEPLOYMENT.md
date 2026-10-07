# Deployment

How the site is built and published, how to put it on your own domain, and what changes
compared with a normal web host.

## The short version

```
 this repository (private)           GitHub Actions             GitHub Pages            GoDaddy
 ─────────────────────────   push   ──────────────   publish   ──────────────   DNS   ──────────
  website code + content   ───────►  builds the site  ───────►  serves the files ◄───── www.ramanisteel.com
```

- **Code, build and hosting are all GitHub.** No Vercel, Netlify or Cloudflare. The only actions
  used in the workflow are GitHub's own (`checkout`, `setup-node`).
- **GoDaddy only provides the domain name.** It points at GitHub; nothing runs there.
- **One outside service remains: Supabase**, the database. It holds the catalogue (read when the
  site is built) and the enquiries (written by the visitor's browser). It is not hosting — the site
  keeps working if it is paused — but the enquiry forms and the twice-weekly rebuild depend on it.

## Why there are two repositories

GitHub Pages serves a **private** repository only on a paid GitHub plan. This repository is private
because it holds internal documents (requirements, SEO strategy, database notes). So:

| Repository | Visibility | Contains |
|---|---|---|
| `ramani-steel` | private | the source — this repository |
| `ramani-steel-preview` | public | the built review copy, hidden from search engines |
| *(you create)* e.g. `ramanisteel-site` | public | the built live site |

The public repositories hold **only generated files**. `scripts/publish-pages.mjs` is the only thing
that writes to them and refuses to publish anything source-shaped (`.ts`, `.env`, the requirements
document). Do not edit them by hand — the next deploy replaces everything.

## One-time setup

### 1. Switch on the enquiry function in the database

In the Supabase dashboard → **SQL editor**, paste and run
`supabase/migrations/0005_public_enquiry_function.sql`. It is safe to run twice.

This is required, not optional. The live database currently rejects the "Get price" button's
enquiries (its `quick_enquiry` type isn't in the table's enum, and `email` is mandatory), and a
static site has no server to hold a key, so the browser has to submit through this function. Until
it is applied, leave `NEXT_PUBLIC_STATIC_FORMS` unset and the forms show a phone/email panel instead
— a form that looks live but can't save a lead is worse than none.

### 2. Create a token for publishing

GitHub → **Settings → Developer settings → Fine-grained tokens → Generate new token**

- Repository access: only `ramani-steel-preview` (and the live-site repository once it exists)
- Permissions: **Contents: Read and write**. Nothing else.
- Expiry: the longest it allows.

Then in the **private** repository → **Settings → Secrets and variables → Actions**, add the token
as a **secret** named `PAGES_DEPLOY_TOKEN`.

### 3. Add the repository variables

Same page, **Variables** tab:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | your project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | the **anon** (public) key — never the service-role key |
| `NEXT_PUBLIC_STATIC_FORMS` | `1`, once step 1 is done |
| `DEPLOY_TARGET` | `preview` (leave it until you go live) |

These are public by design; the database restricts what the anon key can do.

### 4. First run

**Actions** tab → **Deploy site** → **Run workflow**. It lints, type-checks, builds and publishes the
review copy to `https://ramanisteelhouse.github.io/ramani-steel-preview/`. From here every push to
`main` redeploys it.

## Putting it live on your GoDaddy domain

Do this when you are happy with the review copy. **It replaces the current ramanisteel.com.**

1. **Create the live repository.** New **public** repository, e.g. `ramanisteelhouse/ramanisteel-site`
   (empty — no README). Give the token from step 2 access to it.
2. **Enable Pages on it.** That repository → **Settings → Pages** → Source **Deploy from a branch**,
   branch `main`, folder `/ (root)`. (Nothing to publish yet; this just switches it on.)
3. **Add variables** to the private repository:
   - `PAGES_REPO_PRODUCTION` = `ramanisteelhouse/ramanisteel-site`
   - `NEXT_PUBLIC_SITE_URL` = `https://www.ramanisteel.com`
4. **Run the workflow once with `production` chosen.** This writes a `CNAME` file (your domain) and
   redirect pages for the old `.html` addresses.
5. **Point GoDaddy at GitHub.** GoDaddy → your domain → **DNS**:
   - `CNAME` record: host `www` → value `ramanisteelhouse.github.io`
   - For the bare domain (`ramanisteel.com`), four `A` records, host `@`:
     `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`

   These are the addresses GitHub publishes for Pages; confirm them against GitHub's page
   *"Managing a custom domain for your GitHub Pages site"* before entering them, as GitHub can
   change them. Remove any old `A` / `CNAME` records for the same host that point elsewhere.
6. **Enable HTTPS.** Live repository → **Settings → Pages** → enter `www.ramanisteel.com` as the
   custom domain, wait for the DNS check to pass (minutes to a few hours), then tick
   **Enforce HTTPS**. GitHub issues the certificate itself.
7. **Make production the default.** Set the variable `DEPLOY_TARGET` = `production`. From now on a
   push to `main` publishes the live site, and the review copy stops updating.
8. **Tell Google.** Add the site in Search Console and submit `https://www.ramanisteel.com/sitemap.xml`.

## Day to day

| You do | What happens |
|---|---|
| Push a code or content change to `main` | The site rebuilds and republishes (a few minutes) |
| Edit the catalogue in Supabase | Appears at the next rebuild — Monday/Thursday automatically, or run the workflow |
| An enquiry is submitted | Saved in Supabase → **Table editor → `inquiries`** (newest first) |
| Something looks wrong | Re-run the workflow on an earlier commit |

The twice-weekly rebuild has a second job: it makes a request to the database, which stops the free
Supabase plan pausing the project after a week without activity.

## What is different from a normal web host

Worth knowing, because each of these is a real trade-off of GitHub-only hosting:

- **Enquiry emails are not sent.** Sending mail needs a secret key, and a static site has nowhere safe
  to keep one. Enquiries land in the `inquiries` table; someone has to look. (Email was never switched
  on — the mail provider variables are blank — so nothing was lost, but it is the first thing to add
  if the sales team wants an alert. It needs a mail-sending service plus a small Supabase function
  triggered by each new enquiry; say if you want it, and which service you would accept.)
- **No custom response headers.** The old security headers (CSP, `X-Frame-Options`) cannot be set on
  GitHub Pages. HTTPS is still enforced.
- **Redirects are pages, not 301s.** Old `.html` addresses are small pages that redirect instantly and
  name the new address as canonical, which search engines follow. The true 301 is not available.
- **Cache lifetime is fixed at 10 minutes.** GitHub decides it, so repeat visits re-validate files a
  CDN host would hold for a year. First visits are unaffected.
- **Content is a snapshot.** Pages are built from the database at build time, so a catalogue edit is
  not live until the next rebuild.
- **Pause-proof.** The reverse of the above: because pages are pre-built, a paused or unreachable
  database no longer takes the site down. Only the forms (which fail gracefully with the phone
  number) and the next rebuild are affected.

## Page speed — measured, not assumed

From the production build (gzipped, which is what a visitor downloads):

| | Size |
|---|---|
| Home page HTML | 19 KB |
| Product page HTML | 24 KB |
| Logo (vector) | 24 KB |
| Typical product photo | 60–150 KB |
| 3D hero engine (desktop only) | 251 KB — loaded after the page has painted, never on phones |

The 3D scene is the largest single item but it is deferred past first paint and skipped below 768 px,
so it does not delay the headline or the first screen. Nine photos are over 150 KB (the largest 402 KB);
recompressing them would save roughly 20% and is the next speed improvement available.

## Running it yourself

```bash
npm run dev              # local development, full server features
npm run build:preview    # builds the review copy into out/
npm run build:pages      # builds the live site into out/ (needs NEXT_PUBLIC_SITE_URL)
```

`out/` is the whole deployment. Publishing it by hand:

```bash
PAGES_DEPLOY_TOKEN=... node scripts/publish-pages.mjs ramanisteelhouse/ramani-steel-preview
```
