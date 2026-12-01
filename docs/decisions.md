# Decisions and progress (iBuy585)

## Progress
- [x] Project created from the Orlando Sell Now build (2026-12-01).
- [x] Facts, colors (logo black + red), tracking, REsimpli routing set.
- [x] Core pages, 7 New York situation pages, 9 town pages, 5 migrated blog posts, redirects (22 old URLs pass).
- [x] GitHub repo danbme-agents/ibuy585; preview live at https://ibuy585.danbme.workers.dev (2026-12-01): 37 sitemap pages 200, 22 old URLs OK, noindex header.
- [x] RESIMPLI_API_KEY secret added; test lead "585 Test Ave" arrived in REsimpli (New Leads, Primary Market, Website) 2026-12-01.
- [x] Content sign-off 2026-12-01 (Claude Docs "iBuy585 Content Sign-Off"): all approved; removed the "we'll show you comparable sales and repair costs" promise; property type "multi-family homes". Dan confirmed the NY RPL 265-a item.
- [x] DNS moved to Cloudflare 2026-12-01 (registry NS dion/julissa.ns.cloudflare.com; registrar stays GoDaddy). Records copied: 5 Google MX, SPF simplified to `v=spf1 include:_spf.google.com ~all` (was a GoDaddy SPF helper), 2 google-site-verification, one other TXT; _domainconnect removed; A/www left DNS-only to GoDaddy hosting until launch.
- [x] LAUNCHED 2026-12-01 on https://ibuy585.com (Dan connected the domain to the Worker; www -> root Redirect Rule keeps query strings). Live check: all sitemap pages and 22 old URLs OK, indexable, tracking IDs present, Text links on, MX/SPF on Google. Some requests still reached the old GoDaddy WordPress (Apache) through stale DNS caches right after the switch; clears within 1–2 days.
- [x] Sitemap submitted in Search Console (Domain property ibuy585.com), status Success, 2026-12-01.
- [ ] After launch: GOOGLE_PLACES_API_KEY repo secret (rating badge); delete REsimpli test lead (585 Test Ave); cancel GoDaddy hosting after 2–4 weeks (keep domain + Google email); optional DKIM in Google Workspace.

## Decided (Dan's answers in the rebuild plan, 2026-12-01)
| Date | Decision |
|---|---|
| 2026-12-01 | Legal entity Paramount Communities LLC. Phone (585) 575-1008 everywhere; accepts texts (confirmed 2026-12-01). No public email. |
| 2026-12-01 | Offer within 24 hours; close on the seller's timeline; no seller closing costs. Since 2016; 300+ completed deals. |
| 2026-12-01 | Keep "one of the top buyers of properties in Western New York" (Dan's instruction; not independently verifiable — flagged to Dan). |
| 2026-12-01 | Comparison figures: ~6% commissions, 60–90 days, 5–25 showings (same as Orlando); plus old-site figures approved as stated: ~2% seller closing costs, up to 15% of sales fall through. |
| 2026-12-01 | Service area: Monroe, Ontario, Wayne counties. Town pages: Greece, Irondequoit, Gates, Henrietta, Brighton, Webster, Fairport (Perinton), Pittsford, Victor (Ontario County). |
| 2026-12-01 | Other offer options, virtual walkthroughs, Leave Behind Program: same as Orlando. |
| 2026-12-01 | Google Business Profile Place ID ChIJp_mDkO_N1okRI8C9ppcGidk (from the Elfsight widget f76b7c45-…-589486789ac0). Rating hidden until the daily updater fetches it (needs GOOGLE_PLACES_API_KEY in this repo). |
| 2026-12-01 | REsimpli: campaign "ROC Website", market "Primary Market", pipeline Active Leads → New Leads (IDs in worker/resimpli.ts). |
| 2026-12-01 | Tracking kept: GA4 G-GM3NWPPPQJ + G-VB8YQR88FT, Google Ads AW-16462490680 (lead label NZ6fCKiEhZMZELjY9qk9), Meta pixels 1052260556950847 + 2953270301510851. GTM-5C3JNR7S dropped (gtag loads the same tags directly; Dan OK'd). |
| 2026-12-01 | New family photo (Dan, 2026-12-01). 3 Rochester case studies published, anonymized, on Dan's instruction (East Irondequoit vacant house, Rochester 1900s home with old mortgage, Plymouth-Exchange two-family). Multi-family homes added to property types (Dan's wording). |
| 2026-12-01 | No chat. YouTube landing pages redirect to /my-offer/ (no YouTube ads running). Store plugin pages redirect home. |

## Open
- Legal sections on situation pages cite NY statutes (nysenate.gov); attorney review recommended. Not stated because unverified: NY foreclosure settlement conference, Rochester Good Cause Eviction.
- Migrated posts: figures to confirm (5–6% commission, 1.5–2% closing costs, 30–90 days to sell); "7 days" closing claims replaced with "on the date you choose".
- WordPress Redirection plugin export (if installed on ibuy585.com).
