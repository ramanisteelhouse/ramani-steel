# Environment Variables

Names and purposes only. **No values in this file, ever.** Values live in GitHub repository variables/secrets
(see `DEPLOYMENT.md`) and in a local `.env.local` that is gitignored.

## Supabase

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Browser | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser | Read-only public key. Has **no insert grant** on any table. |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only** | Lead inserts and admin writes. Imported only by `lib/supabase/admin.ts`, which carries `import 'server-only'`. Leaking this key exposes the whole database. |
| `SUPABASE_DB_URL` | Server / CI | Migrations |

## Email

| Variable | Scope | Purpose |
|---|---|---|
| `EMAIL_PROVIDER_API_KEY` | Server | Transactional send (Resend by default) |
| `EMAIL_FROM_ADDRESS` | Server | Verified sender domain |
| `SALES_NOTIFICATION_RECIPIENTS` | Server | Comma-separated sales inbox list — `[CONTENT REQUIRED]` |

## Site

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Browser | Canonical origin, used by sitemap, canonicals and OG tags |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Browser | WhatsApp CTA — `[CONTENT REQUIRED]` |
| `REVALIDATION_SECRET` | Server | Guards the on-demand revalidation route |

## Analytics

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Browser | GA4 |
| `NEXT_PUBLIC_GSC_VERIFICATION` | Browser | Search Console meta verification |

## Anti-spam (only if abuse appears)

| Variable | Scope | Purpose |
|---|---|---|
| `TURNSTILE_SITE_KEY` | Browser | Cloudflare Turnstile |
| `TURNSTILE_SECRET_KEY` | Server | Server-side verification |

## CRM (optional, when the outbox is wired up)

| Variable | Scope | Purpose |
|---|---|---|
| `CRM_WEBHOOK_URL` | Server | Destination for `crm_lead_sync` |
| `CRM_WEBHOOK_SECRET` | Server | Request signing |

---

### Rules

1. Only `NEXT_PUBLIC_*` reaches the browser. Everything else is server-only.
2. `SUPABASE_SERVICE_ROLE_KEY` is never imported into a component that could render on the client.
3. `.env.local`, `.env.production` and any `*.key` file are gitignored before the first commit.
4. A missing required variable fails the build loudly rather than degrading at runtime.
