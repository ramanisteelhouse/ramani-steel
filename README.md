# Ramani Steel House — ramanisteel.com

B2B website for Ramani Steel House, Mumbai. Importer and stockholder of nickel and nickel alloys,
stainless steel, titanium, duplex and super duplex since 1974.

> **Status: architecture proposal. No application code has been written yet.**
> Five decisions in `ARCHITECTURE.md` §11 gate implementation.

## Documents

| Document | What it covers |
|---|---|
| [BUSINESS_REQUIREMENTS.md](BUSINESS_REQUIREMENTS.md) | Verified company facts, the `[CONTENT REQUIRED]` gaps, and claims that are forbidden |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Stack, rendering, security, deployment, decisions, risks |
| [DATABASE.md](DATABASE.md) | Schema proposal |
| [SEO_STRATEGY.md](SEO_STRATEGY.md) | Positioning, keyword clusters, page structure, legacy redirects |
| [ENVIRONMENT_VARIABLES.md](ENVIRONMENT_VARIABLES.md) | Required variables, names only |

## Read this first

This domain is one of three the group operates. **www.nickelsheets.com** (Aurico Alloys LLP) already
has roughly 750 alloy grade pages, and **www.nickelbusbar.com** already owns the nickel strip and
busbar cluster with 21 published articles and a live enquiry flow. Building a full overlapping
catalogue here would put the group's own domains in competition with each other.

`ARCHITECTURE.md` §0 sets out the recommended split, and it is Decision A.

## Proposed stack

Next.js 15 (App Router) · TypeScript · React 19 · Tailwind CSS v4 · Supabase Postgres, Auth and
Storage · static export hosted on GitHub Pages (see `DEPLOYMENT.md`).

## Development phases

| Phase | Work | Gated on |
|---|---|---|
| 1–2 | Business discovery, requirements | ✅ Complete |
| 3 | Information architecture | **Decision A** |
| 4 | Keyword architecture, legacy site crawl and redirect map | Decision A |
| 5 | Database schema and migrations | **Decision B** |
| 6 | Project scaffold, Supabase wiring, CI | **Decision C** |
| 7 | Design system and component library | — |
| 8 | Homepage | Phase 7 |
| 9 | Product, category, industry pages | Phases 5, 7 |
| 10 | Lead generation: quote form, enquiry, email, CRM outbox | Sales recipients |
| 11 | Admin and CMS | Phase 5 |
| 12 | Blog and technical articles, migrating the 28 existing content packages | Phase 11 |
| 13 | Technical SEO: sitemap, robots, schema, redirects | Phase 9 |
| 14–16 | Performance, accessibility, security review | — |
| 17 | Testing (Vitest, Playwright, Lighthouse) | — |
| 18 | Production deployment and Search Console migration | Certifications, MOQ, lead times |

## Repository

Intended remote: `github.com/ramanisteelhouse/ramani-steel.git` — currently returns
"Repository not found" from this machine. It either does not exist yet or this machine lacks access.
See Risk R7.

## What must not happen

The Supabase project `fzrnezhbfyrpvudlsqny` is **live**, serving nickelbusbar.com, and holds 22
product enquiries, 13 quote requests and 2,232 visitor log rows. No migration from this repository
runs against it. This site targets a new, separate Supabase project.
