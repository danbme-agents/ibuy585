# iBuy585.com — guide for Claude sessions

Lead-generation website for iBuy585, a Rochester, NY cash home buyer (Paramount Communities LLC, founder Dan Brault). Built from the Orlando Sell Now site (github.com/danbme-agents/orlandosellnow); keep shared fixes in sync when practical.
Replacing a WordPress site. Primary goal: qualified seller leads from organic search and Google Ads.

## Read first
- `docs/assessment.md` — approved rebuild plan (also in Claude Docs: "iBuy585 Website Rebuild Plan").
- `docs/decisions.md` — decisions made and still open. Update it when a decision changes.
- `docs/content-rules.md` — claim and content rules. **Never invent facts, reviews, case studies, or legal claims.**

## Stack
- Astro 7 (static output) + TypeScript + Tailwind CSS 4 (`src/styles/global.css` holds design tokens).
- Cloudflare Workers: static files from `dist/`, plus `worker/index.ts` for `/api/*` only.
- Company facts live in `src/data/company.ts`. Pages must import facts from there, not hard-code them.

## Commands
- `npm run dev` — Astro dev server (no `/api` routes).
- `cp .dev.vars.example .dev.vars && npm run preview` — full site + Worker locally on :8787 (leads are logged, not sent).
- `npm run verify` — type check, unit tests, build, content quality gate. Must pass before every commit.

## Rules
- Keep trailing slashes and existing WordPress URLs (see URL map in `docs/assessment.md` §F).
- Funnel pages (`/thanks/`, `/my-offer/`) are `noindex` and excluded from the sitemap. `/offer/` 301s to `/my-offer/`.
- Old WordPress URLs: `public/_redirects` + `scripts/old-urls.txt`. Run `npm run preview` then `npm run test:old-urls` after any URL change.
- Blog posts and guides live in `src/content/articles/`; the `path` field is the URL and must never change for migrated posts.
- No new dependencies without a clear reason. No client-side frameworks; small vanilla scripts only.
- Secrets go in Cloudflare (`wrangler secret put`), never in Git or chat.
- Do not deploy to production or change DNS without Dan's explicit approval.

## Automation
- Google rating: `.github/workflows/update-google-rating.yml` runs daily, updates `src/data/google-rating.json` (never edit `googleRating` in company.ts by hand).

## Content editor
- Sveltia CMS: `public/admin/index.html` + `public/admin/config.yml`. Keep the CMS fields in sync with `src/content.config.ts` whenever a schema changes. Staff guide: `docs/editing-guide.md`.

## Current status
See "Progress" in `docs/decisions.md`.
