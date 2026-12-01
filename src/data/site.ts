/** Navigation and shared content lists. `href` is omitted until the page exists. */

export type NavItem = { label: string; href: string };

export const mainNav: NavItem[] = [
  { label: 'How It Works', href: '/how-it-works/' },
  { label: 'Leave Behind', href: '/leave-behind-program/' },
  { label: 'Compare Options', href: '/compare/' },
  { label: 'Reviews', href: '/reviews/' },
  { label: 'About', href: '/about-us/' },
  { label: 'Contact', href: '/contact/' },
];

/** Extra links shown in the footer and the mobile menu. */
export const secondaryNav: NavItem[] = [
  { label: 'Situations We Help With', href: '/situations/' },
  { label: 'Areas We Buy', href: '/locations/' },
  { label: 'Blog', href: '/blog/' },
  { label: 'FAQ', href: '/faq/' },
  { label: 'Privacy Policy', href: '/privacy-policy/' },
];

import type { IconName } from '../components/Icon.astro';

export type Situation = { title: string; blurb: string; href?: string; icon: IconName };

/** Seller situations shown on the homepage and city pages. `href` links to the dedicated page when one exists. */
export const situations: Situation[] = [
  { title: 'Inherited a house', icon: 'heart-handshake', href: '/situations/inherited-house/', blurb: 'Sell a family home during or after probate without clearing it out first.' },
  { title: 'Facing foreclosure', icon: 'gavel', href: '/situations/foreclosure/', blurb: 'Explore a sale before the auction date and protect your options.' },
  { title: 'Divorce', icon: 'users', href: '/situations/divorce/', blurb: 'A clean, fast sale both parties can agree on.' },
  { title: 'Major repairs', icon: 'hammer', href: '/situations/house-needs-repairs/', blurb: 'Roof, foundation, plumbing, or outdated systems: we buy it as-is.' },
  { title: 'Fire or water damage', icon: 'flame', href: '/situations/house-needs-repairs/', blurb: 'Skip the restoration project and insurance back-and-forth.' },
  { title: 'Tired landlord', icon: 'key-round', href: '/situations/rental-property-tenants/', blurb: 'Sell a rental with or without tenants in place.' },
  { title: 'Vacant property', icon: 'door-open', blurb: 'Stop paying taxes, insurance, and upkeep on an empty house.' },
  { title: 'Relocating', icon: 'truck', blurb: 'Close on your schedule, even if you have already moved.' },
  { title: 'Downsizing', icon: 'shrink', blurb: 'Move to something smaller without months of showings.' },
  { title: 'Liens or code violations', icon: 'file-warning', href: '/situations/liens-code-violations/', blurb: 'We can work through title issues and open violations at closing.' },
  { title: 'House won’t sell', icon: 'tag', href: '/situations/house-wont-sell/', blurb: 'Listing expired? Get a firm offer instead of more price cuts.' },
  { title: 'Just want it simple', icon: 'smile', blurb: 'Well-kept home, but you value speed and certainty over showings.' },
];
