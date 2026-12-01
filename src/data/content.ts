/** Shared page content used on the homepage and core pages. Facts come from company.ts. */
import { offer, serviceArea, countiesText } from './company';

export type Faq = { q: string; a: string };

/** The three-step process. `tag` is the short badge shown above each step title. */
export const steps = [
  {
    tag: 'Free & no obligation',
    title: 'Tell us about the house',
    body: 'Enter the address and how to reach you. We may ask a few questions and take a quick look at the house: in person, by video call, or from photos you send. No cleaning or staging needed.',
  },
  {
    tag: `Offer ${offer.offerTiming}`,
    title: 'Get your fair cash offer',
    body: 'We explain exactly how we arrived at the number. There is no obligation and no pressure to accept.',
  },
  {
    tag: 'Close on your timeline',
    title: 'Pick your closing date',
    body: 'You choose the closing date, whether that is soon or months from now. Take what you want and leave the rest.',
  },
];

/**
 * Comparison rows. Icons: our column shows a check unless usGood is false; listing shows an X unless listingGood is true.
 * `usFigure` / `listingFigure` are the big numbers shown above the text. Listing figures are typical ranges approved by Dan
 * for Rochester (2026-12-01): ~6% commissions, 60–90 days to close, 5–25 showings (same as Orlando), plus the
 * figures from the old iBuy585 site Dan approved "as stated": ~2% seller closing costs, up to 15% of sales fall through.
 */
export type ComparisonRow = {
  label: string;
  us: string;
  listing: string;
  usFigure?: string;
  listingFigure?: string;
  usGood?: boolean;
  listingGood?: boolean;
};

export const comparison: ComparisonRow[] = [
  { label: 'Agent commissions', usFigure: '$0', us: 'No agent, no commission', listingFigure: '~6%', listing: 'Of the sale price, typically paid from your proceeds' },
  { label: 'Time to close', usFigure: 'Your date', us: 'You pick the closing date that works for you', listingFigure: '60–90 days', listing: 'Typical time from listing to closing' },
  { label: 'Showings', usFigure: '1', us: 'One walkthrough, or just photos or a video call', listingFigure: '5–25', listing: 'Typical number of showings and open houses' },
  { label: 'Repairs and updates', usFigure: 'None', us: 'We buy as-is', listing: 'Often requested by buyers or their lender' },
  { label: 'Cleaning and staging', usFigure: 'None', us: 'Leave it as it is', listing: 'Usually expected before photos and showings' },
  { label: 'Seller closing costs', usFigure: 'None', us: 'We cover them', listingFigure: '~2%', listing: 'Average closing costs paid by the seller' },
  { label: 'Buyer financing risk', usFigure: 'None', us: 'Cash purchase, no lender approval', listingFigure: 'Up to 15%', listing: 'Of sales fall through before closing' },
  { label: 'Unwanted belongings', usFigure: 'Leave them', us: 'Take what you want, leave the rest', listing: 'You remove everything' },
];

export const faqs: Faq[] = [
  {
    q: 'How do you determine your cash offer?',
    a: 'We look at the property’s location, condition, needed repairs, and recent comparable sales nearby. We walk you through the numbers so you can see how we got there.',
  },
  {
    q: 'Do you only make cash offers?',
    a: 'No. A straightforward cash offer is what most sellers choose, but depending on the house and your timeline, we can sometimes offer other options that may net you a higher price. We’ll explain each option so you can pick what works best for you.',
  },
  {
    q: 'Do you need to come see the house?',
    a: 'We’ll need a look at the property, but it’s flexible: a quick in-person visit, a video call walkthrough, or simply photos you send us, whichever is easiest for you.',
  },
  {
    q: 'Am I obligated to accept your offer?',
    a: 'No. Requesting an offer is free, and you are never obligated to accept it.',
  },
  {
    q: 'Do I need to make repairs or clean the house?',
    a: 'No. We buy houses in any condition. You don’t need to repair, clean, or stage anything.',
  },
  {
    q: 'What if the house is full of belongings?',
    a: 'That’s what our Leave Behind Program is for. Take what you want to keep and leave the rest. No clean-out or dumpster needed.',
  },
  {
    q: 'Are there fees or commissions?',
    a: 'No. There are no agent commissions, and you don’t pay seller closing costs.',
  },
  {
    q: 'How fast can you close?',
    a: 'On your timeline. You pick the closing date, whether you need to move quickly or need a few months.',
  },
  {
    q: 'Can you buy a house with tenants living in it?',
    a: 'Yes. We buy rental properties with tenants in place, so you don’t need to wait for a lease to end or handle an eviction before selling.',
  },
  {
    q: 'I’m behind on payments or facing foreclosure. Can I still sell?',
    a: 'In many cases, yes. Timing matters, so the earlier you reach out, the more options you usually have. We’ll talk through your situation and timeline with you.',
  },
  {
    q: 'What if there are liens or code violations on the property?',
    a: 'We often buy houses with liens, back taxes, or open code violations. We’ll review what’s owed and explain how it would be handled at closing.',
  },
  {
    q: 'What kinds of properties do you buy?',
    a: `${serviceArea.propertyTypes.join(', ')} throughout ${countiesText()}, in any condition.`,
  },
  {
    q: 'Do you only buy distressed houses?',
    a: 'No. Many of the homeowners we work with have well-kept homes and simply prefer a faster, simpler sale without showings or uncertainty.',
  },
  {
    q: 'What happens to my information?',
    a: 'Only our team uses it, to evaluate your property and contact you about your offer. We never sell your information.',
  },
];

