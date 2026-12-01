/**
 * Content collections. Each city page is one Markdown file in src/content/locations/.
 * The schema below is enforced at build time, so a page with missing required fields won't publish.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const locations = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/locations' }),
  schema: z.object({
    /** City name as shown on the page, e.g. "Clermont". */
    name: z.string(),
    county: z.string(),
    /** <title>, max ~60 characters. */
    title: z.string().max(65),
    /** Meta description, ~120–160 characters. */
    description: z.string().min(80).max(170),
    /** One or two sentences under the H1. */
    intro: z.string(),
    /** Neighborhoods/areas we buy in (for display). */
    areas: z.array(z.string()).min(3),
    /** City-specific things sellers should know. */
    considerations: z.array(z.object({ title: z.string(), body: z.string() })).min(3),
    /** City-specific FAQs. */
    faqs: z.array(z.object({ q: z.string(), a: z.string() })).min(3),
    /** Official local resources (county clerk, property appraiser, city). */
    resources: z.array(z.object({ label: z.string(), url: z.url() })).min(2),
    /** Slugs of nearby city pages to link to. */
    nearby: z.array(z.string()).default([]),
    /** Sources used to verify local facts (not shown on the page). */
    sources: z.array(z.url()).min(1),
    /** Last fact-check date. Re-check every 12 months. */
    reviewedAt: z.coerce.date(),
  }),
});

const situations = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/situations' }),
  schema: z.object({
    /** Short label used in lists and buttons, e.g. "Inherited a house". */
    label: z.string(),
    /** Page H1. */
    heading: z.string(),
    /** <title>, max ~60 characters. */
    title: z.string().max(65),
    description: z.string().min(80).max(170),
    intro: z.string(),
    /** Display order in lists. */
    order: z.number(),
    /** What the seller is dealing with. */
    challenges: z.array(z.object({ title: z.string(), body: z.string() })).min(3),
    /** New York-specific facts. Every point must be backed by an entry in `sources`. */
    stateLaw: z.object({
      heading: z.string(),
      points: z.array(z.string()).min(2),
    }),
    /** Honest overview of the seller's options, including ones that don't involve us. */
    options: z.array(z.object({ title: z.string(), body: z.string() })).min(2),
    faqs: z.array(z.object({ q: z.string(), a: z.string() })).min(3),
    /** Slugs of related situation pages. */
    related: z.array(z.string()).default([]),
    /** Sources shown on the page. Prefer official sources (NY laws on nysenate.gov, NY courts, state agencies). */
    sources: z.array(z.object({ label: z.string(), url: z.url() })).min(1),
    /** Legal/financial facts must be re-checked at least this often. */
    reviewedAt: z.coerce.date(),
    reviewEveryMonths: z.number().default(6),
  }),
});

const articles = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/articles' }),
  schema: z.object({
    /** Article H1. */
    title: z.string(),
    /** <title> tag, max ~60 characters. */
    seoTitle: z.string().max(65),
    description: z.string().min(50).max(170),
    /** Full URL path, e.g. "/how-to-sell-my-house-fast-orlando/". Existing WordPress URLs must never change. */
    path: z.string().regex(/^\/[a-z0-9\-\/]+\/$/),
    /** "post" = blog article, "guide" = Home Selling Guide page. */
    kind: z.enum(['post', 'guide']),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    /** Original WordPress ID (migrated content only). */
    wordpressId: z.number().optional(),
    /** Migrated articles start as "needs-review" until Dan has fact-checked them. */
    reviewStatus: z.enum(['needs-review', 'approved']).default('needs-review'),
  }),
});

const caseStudies = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/case-studies' }),
  schema: z
    .object({
      title: z.string(),
      /** <title>, max ~60 characters. */
      seoTitle: z.string().max(65),
      description: z.string().min(80).max(170),
      /** One-sentence teaser for lists. */
      summary: z.string(),
      city: z.string(),
      county: z.string(),
      /** Optional: matching situation page slug, e.g. "inherited-house". */
      situation: z.string().optional(),
      propertyType: z.string().optional(),
      /** Condition notes, e.g. "Vacant for a year". */
      condition: z.array(z.string()).default([]),
      /** Required before publishing: how it ended (closing timing, what the seller got). */
      outcome: z.string().default(''),
      /** Optional seller quote, only with the seller's written permission. */
      quote: z.string().optional(),
      photos: z.array(z.object({ src: z.string(), alt: z.string() })).default([]),
      // ---- Publishing checklist (enforced below) ----
      status: z.enum(['draft', 'published']).default('draft'),
      closed: z.boolean().default(false),
      closedDate: z.coerce.date().optional(),
      sellerPermission: z.boolean().default(false),
      /** Who approved publishing an anonymized story (no names/photos/addresses) without asking the seller. */
      approvedBy: z.string().optional(),
      photoPermission: z.boolean().default(false),
      /** Internal notes (never shown on the site). */
      internalNotes: z.string().optional(),
    })
    .superRefine((d, ctx) => {
      if (d.status !== 'published') return;
      const need = (ok: boolean, message: string) => ok || ctx.addIssue({ code: 'custom', message });
      need(d.closed, 'Case study can only be published after the deal has closed (set closed).');
      need(d.sellerPermission || !!d.approvedBy, 'Case study needs the seller\'s permission, or Dan\'s approval for an anonymized story (approvedBy).');
      need(d.photos.length === 0 || d.photoPermission, 'Photos need permission before publishing (photoPermission).');
      need(d.outcome.trim().length > 0, 'Write the outcome before publishing.');
    }),
});

export const collections = { locations, situations, articles, caseStudies };
