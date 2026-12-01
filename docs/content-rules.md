# Content rules

These apply to every page, whether written by staff, Claude, or anyone else.

1. **Facts come from `src/data/company.ts`.** Deal count, founding year, phone, offer timing, and program terms.
   Only Dan approves changes to that file.
2. **Wording that matters:**
   - Say "400+ completed real estate deals", not "400+ homes we bought". Some transactions are assignments or novations.
   - Say "close in as little as 7 days when the title and paperwork allow", never "guaranteed 7-day close".
   - Say "no seller closing costs under our program".
3. **Never publish:** guarantees, "top dollar / highest / best price", ratings or accreditations we can't prove
   (BBB, "5-star"), invented statistics, fake reviews, fake case studies, stock photos presented as customers.
   `npm run check:content` blocks the most common of these automatically.
4. **Florida legal or financial information** (probate, foreclosure, taxes, HOA, condo assessments) needs a cited
   source and Dan's sign-off, and is re-checked every 6 months.
5. **City pages** need real local substance (county process, neighborhoods, local proof) and must not reuse
   another city page's text with the name swapped.
6. **Reviews and case studies** must be real, attributed, and published with the seller's permission.
