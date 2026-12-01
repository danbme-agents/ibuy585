/**
 * COMPANY FACTS REGISTRY — the single source of truth for every business claim on the site.
 *
 * Rules (see docs/content-rules.md):
 *  - Only Dan Brault may approve changes to this file.
 *  - Pages must import facts from here instead of typing numbers/claims by hand.
 *  - Never add a claim that cannot be backed up (no "guaranteed", "highest price", awards, ratings).
 */

import googleRatingData from './google-rating.json';

export const company = {
  brand: 'iBuy585',
  domain: 'ibuy585.com',
  url: 'https://ibuy585.com',
  legalName: 'Paramount Communities LLC',
  /** Region wording used across the site. */
  region: 'Rochester',
  regionLong: 'the Rochester area',
  stateName: 'New York',
  founder: {
    name: 'Dan Brault',
    title: 'Founder',
    /** Author page used for bylines and Person schema. */
    url: '/about-us/',
    // Approved bio language from the existing About page.
    shortBio:
      'Dan was born and raised in Rochester, NY. He is a father of two, a coach, and a local business owner. Since 2016 he has worked with homeowners who want a simpler way to sell.',
  },
  foundedYear: 2016,
  /** Wording matters: "completed real estate deals", not "homes we bought". Confirmed by Dan 2026-12-01. */
  dealsCompleted: '300+',
  /** Kept at Dan's request (2026-12-01). */
  rankingClaim: 'one of the top buyers of properties in Western New York',
  phone: {
    display: '(585) 575-1008',
    href: 'tel:+15855751008',
    /** Number accepts texts (confirmed by Dan 2026-12-01). null = calls only (hides the Text buttons). */
    smsHref: 'sms:+15855751008' as string | null,
    e164: '+15855751008',
  },
  /** No public email (Dan, 2026-12-01). */
  email: '' as string,
  /** Google "write a review" link for the iBuy585 Business Profile. */
  googleReviewsUrl: 'https://search.google.com/local/writereview?placeid=ChIJp_mDkO_N1okRI8C9ppcGidk',
  /**
   * Google rating shown on the site. Updated automatically once a day from Google
   * (.github/workflows/update-google-rating.yml -> src/data/google-rating.json).
   */
  googleRating: {
    stars: googleRatingData.stars.toFixed(1),
    count: googleRatingData.count,
    asOf: googleRatingData.updatedAt,
  },
  /** Google Place ID of the Business Profile (from the Elfsight reviews widget). */
  googlePlaceId: 'ChIJp_mDkO_N1okRI8C9ppcGidk',
  googleBusinessProfileUrl: 'https://www.google.com/maps/place/?q=place_id:ChIJp_mDkO_N1okRI8C9ppcGidk',
  /** Elfsight Google Reviews widget (existing subscription). */
  reviewsWidgetId: 'f76b7c45-cd9c-48e9-ae44-589486789ac0',
  social: {
    facebook: 'https://www.facebook.com/rochesterhousebuyer',
    instagram: 'https://www.instagram.com/ibuy_585/',
  },
} as const;

/**
 * Analytics: the same Google tags the WordPress site uses (kept per Dan, 2026-11-16).
 * Tags load only on the production domain, so previews and local testing never pollute the data.
 */
export const analytics = {
  productionHosts: ['ibuy585.com', 'www.ibuy585.com'],
  ga4Ids: ['G-GM3NWPPPQJ', 'G-VB8YQR88FT'],
  googleAdsId: 'AW-16462490680',
  /** Meta (Facebook) pixels, both from the WordPress site (one was added by the PixelYourSite plugin). */
  metaPixelIds: ['1052260556950847', '2953270301510851'],
  /** Google Ads "Submit lead form" conversion (same label the WordPress site used). */
  adsLeadConversionLabel: 'NZ6fCKiEhZMZELjY9qk9' as string,
  /** Google Ads "Calls from website" conversion. Empty = off (WordPress used none for iBuy585). */
  adsCallTrackingLabel: '' as string,
  /** Optional extra conversion for phone-number taps. Empty = off. */
  adsCallConversionLabel: '' as string,
};

/** Offer terms. Keep phrasing exactly as approved. */
export const offer = {
  offerTiming: 'within 24 hours',
  /** Dan (2026-12-01): "close on your timeline". */
  closeTiming: 'on your timeline',
  closeQualifier: 'on the date you choose',
  points: [
    'Cash offer within 24 hours',
    'No repairs or cleaning',
    'No agent commissions',
    'No seller closing costs',
    'You pick the closing date',
    'No obligation to accept',
  ],
} as const;

export const serviceArea = {
  primaryCity: 'Rochester',
  state: 'NY',
  /** Confirmed by Dan 2026-12-01. */
  counties: ['Monroe', 'Ontario', 'Wayne'],
  cities: ['Rochester', 'Greece', 'Irondequoit', 'Gates', 'Henrietta', 'Brighton', 'Webster', 'Fairport', 'Pittsford', 'Victor'],
  propertyTypes: ['Single-family homes', 'Multi-family homes', 'Condos', 'Townhomes'],
  /** Example towns per county for the "Where we buy" section (we buy throughout each county). */
  citiesByCounty: [
    { county: 'Monroe', cities: ['Rochester', 'Greece', 'Irondequoit', 'Gates', 'Henrietta', 'Brighton', 'Webster', 'Fairport', 'Pittsford', 'Chili', 'Penfield'] },
    { county: 'Ontario', cities: ['Victor', 'Canandaigua', 'Geneva', 'Farmington'] },
    { county: 'Wayne', cities: ['Newark', 'Macedon', 'Palmyra', 'Williamson', 'Sodus'] },
  ],
} as const;

/** "A, B, and C" */
export const listText = (items: readonly string[]) =>
  items.length <= 2 ? items.join(' and ') : `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;

/** "Orange, Seminole, ..., and Marion counties" */
export const countiesText = () => `${listText(serviceArea.counties)} counties`;

export const yearsInBusiness = () => new Date().getFullYear() - company.foundedYear;
