# iBuy585.com

Website for iBuy585 (Paramount Communities LLC). Static Astro site hosted on Cloudflare.

## Quick start
```bash
npm install
npm run dev                 # http://localhost:4321 (pages only)
cp .dev.vars.example .dev.vars
npm run preview             # http://localhost:8787 (pages + lead form API, leads logged to console)
npm run verify              # type check + tests + build + content checks
```

## Where things live
| Path | What |
|---|---|
| `src/data/company.ts` | Company facts and approved claims (single source of truth) |
| `src/data/site.ts` | Navigation and seller situations |
| `src/pages/` | Pages (`index.astro` = homepage) |
| `src/components/` | Header, footer, offer form, mobile call bar |
| `src/styles/global.css` | Colors, fonts, buttons |
| `worker/` | Cloudflare Worker for `/api/lead` + validation tests |
| `scripts/check-content.mjs` | Post-build quality gate (banned claims, titles, H1s, sitemap) |
| `docs/` | Strategy, decisions, content rules |

## Deploying
Not deployed yet. Deployment to Cloudflare happens after the lead pipeline (Phase 3) is complete and Dan approves.
