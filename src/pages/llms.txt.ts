/**
 * /llms.txt: a plain-text summary of the business and key pages for AI assistants and AI search tools
 * (format: https://llmstxt.org). Generated from the same data as the site, so it never goes out of date.
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { company, offer, serviceArea, countiesText } from '../data/company';

export const GET: APIRoute = async ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const situations = (await getCollection('situations')).sort((a, b) => a.data.order - b.data.order);
  const cities = (await getCollection('locations')).sort((a, b) => a.data.name.localeCompare(b.data.name));
  const posts = (await getCollection('articles'))
    .filter((a) => a.data.kind === 'post')
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

  const lines = [
    `# ${company.brand}`,
    '',
    `> ${company.brand} (${company.legalName}) is a local cash home buyer in ${company.regionLong}, New York, founded by ${company.founder.name} in ${company.foundedYear}, with ${company.dealsCompleted} completed real estate deals. We buy houses as-is throughout ${countiesText()}, Florida.`,
    '',
    'Key facts:',
    ...offer.points.map((p) => `- ${p}`),
    '- Close on your timeline: the seller picks the closing date',
    `- Property types: ${serviceArea.propertyTypes.join(', ')}`,
    `- Leave Behind Program: sellers take what they want and leave the rest; no clean-out needed`,
    `- Phone: ${company.phone.display}`,
    '',
    '## Main pages',
    `- [Home](${url('/')}): Sell your Rochester house for cash`,
    `- [How It Works](${url('/how-it-works/')}): The three-step process and what to expect`,
    `- [Compare Options](${url('/compare/')}): Cash offer vs. listing with an agent`,
    `- [Leave Behind Program](${url('/leave-behind-program/')}): Sell without cleaning out the house`,
    `- [FAQ](${url('/faq/')}): Common questions about selling for cash`,
    `- [About](${url('/about-us/')}): Founder and company background`,
    `- [Reviews](${url('/reviews/')}): Google reviews from homeowners`,
    `- [Contact](${url('/contact/')}): Phone, email, and offer request`,
    '',
    '## Seller situations',
    ...situations.map((s) => `- [${s.data.label}](${url(`/situations/${s.id}/`)}): ${s.data.description}`),
    '',
    '## Areas we buy',
    `- [Rochester](${url('/')})`,
    ...cities.map((c) => `- [${c.data.name}, NY](${url(`/locations/${c.id}/`)}): ${c.data.county} County`),
    `- [All areas](${url('/locations/')})`,
    '',
    '## Articles',
    ...posts.map((p) => `- [${p.data.title}](${url(p.data.path)})`),
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
