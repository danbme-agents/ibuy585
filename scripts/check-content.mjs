#!/usr/bin/env node
/**
 * Post-build quality gate. Scans every built HTML page in ./dist and fails the build on:
 *  - banned or unsupported marketing claims (see docs/content-rules.md)
 *  - missing/duplicate <title> or meta description, or not exactly one <h1>
 *  - noindex pages leaking into the XML sitemap
 *  - internal links that point to pages or files that don't exist
 *  - city pages whose unique sections share too much text with another city page
 * Usage: npm run build && npm run check:content
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { existsSync } from 'node:fs';

const DIST = new URL('../dist/', import.meta.url).pathname;

/** Phrases we never publish. Lowercase. Add with Dan's approval. */
export const BANNED_PHRASES = [
  'guarantee', // "guaranteed offer", "we guarantee"...
  'top dollar',
  'highest price',
  'best price',
  'pay the most',
  'real estate investment trust',
  'bbb accredited', // only add back if verified
  '5-star rated',
  'dignity', // leftover template copy on the old site
  'lorem ipsum',
];

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(p);
    else if (entry.name.endsWith('.html')) yield p;
  }
}

/** Visible text only: drop scripts, styles, comments, and tags. */
export function visibleText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function checkPage(html) {
  const problems = [];
  const text = visibleText(html);
  const meta = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] ?? '';
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] ?? '';
  for (const phrase of BANNED_PHRASES) {
    if (text.includes(phrase) || title.toLowerCase().includes(phrase) || meta.toLowerCase().includes(phrase)) {
      problems.push(`banned phrase: "${phrase}"`);
    }
  }
  const h1s = (html.match(/<h1[\s>]/gi) || []).length;
  if (h1s !== 1) problems.push(`expected 1 <h1>, found ${h1s}`);
  if (!title) problems.push('missing <title>');
  else if (title.length > 65) problems.push(`title too long (${title.length} chars)`);
  if (!meta) problems.push('missing meta description');
  else if (meta.length > 170) problems.push(`meta description too long (${meta.length} chars)`);
  return { problems, title, meta, noindex: /<meta name="robots" content="noindex/.test(html) };
}

/** Internal hrefs ("/foo/", "/foo/#bar"), excluding protocol-relative and API routes. */
export function internalLinks(html) {
  return [...html.matchAll(/href="(\/[^"#?]*)/g)]
    .map((m) => m[1])
    .filter((h) => !h.startsWith('//') && !h.startsWith('/api/'));
}

/** A link is valid if it points to a built page ("/faq/" -> faq/index.html) or a file ("/favicon.png"). */
function linkExists(href) {
  const clean = decodeURI(href).replace(/^\//, '');
  if (clean === '' || clean.endsWith('/')) return existsSync(join(DIST, clean, 'index.html'));
  return existsSync(join(DIST, clean)) && !existsSync(join(DIST, clean, 'index.html'));
}

/** Text inside elements marked data-unique-content (the city-specific sections). */
export function uniqueText(html) {
  // Each unique block ends with an explicit <span data-unique-end> marker (see locations/[slug].astro).
  const parts = [...html.matchAll(/data-unique-content[^>]*>([\s\S]*?)<span data-unique-end/g)].map((m) => m[1]);
  return visibleText(parts.join(' '));
}

/** Share of 5-word phrases in the smaller text that also appear in the other (0–1). City names are masked. */
export function overlap(a, b, maskA = '', maskB = '') {
  const shingles = (t, mask) => {
    const words = (mask ? t.replaceAll(mask.toLowerCase(), 'city') : t).split(' ').filter(Boolean);
    const set = new Set();
    for (let i = 0; i + 5 <= words.length; i++) set.add(words.slice(i, i + 5).join(' '));
    return set;
  };
  const sa = shingles(a, maskA), sb = shingles(b, maskB);
  if (!sa.size || !sb.size) return 0;
  let shared = 0;
  for (const x of sa) if (sb.has(x)) shared++;
  return shared / Math.min(sa.size, sb.size);
}

export const MAX_CITY_OVERLAP = 0.25;

async function main() {
  let failures = 0;
  const titles = new Map();
  const noindexPaths = [];
  const cityPages = [];

  for await (const file of htmlFiles(DIST)) {
    const path = '/' + relative(DIST, file).replace(/index\.html$/, '').replace(/\.html$/, '/');
    if (path.startsWith('/admin/')) continue; // content editor app, not a site page
    const html = await readFile(file, 'utf8');
    const { problems, title, noindex } = checkPage(html);
    if (noindex) noindexPaths.push(path);
    if (/^\/locations\/[^/]+\/$/.test(path)) {
      const name = (html.match(/We buy houses in ([^,<]+), [A-Z]{2}<\/h1>/) || [])[1] ?? '';
      if (name) cityPages.push({ path, name, text: uniqueText(html) }); // skips guide pages under /locations/
    }
    if (title && !noindex) {
      if (titles.has(title)) problems.push(`duplicate title (also on ${titles.get(title)})`);
      titles.set(title, path);
    }
    for (const href of new Set(internalLinks(html))) {
      if (!linkExists(href)) problems.push(`broken internal link: ${href}`);
    }
    for (const p of problems) {
      console.error(`✗ ${path}: ${p}`);
      failures++;
    }
  }

  // City pages must not be near-duplicates of each other (doorway-page risk).
  for (let i = 0; i < cityPages.length; i++) {
    for (let j = i + 1; j < cityPages.length; j++) {
      const a = cityPages[i], b = cityPages[j];
      const o = overlap(a.text, b.text, a.name, b.name);
      if (o > MAX_CITY_OVERLAP) {
        console.error(`✗ ${a.path} and ${b.path} share ${(o * 100).toFixed(0)}% of their city-specific text (max ${MAX_CITY_OVERLAP * 100}%)`);
        failures++;
      }
    }
  }
  if (cityPages.length) {
    const words = cityPages.map((c) => `${c.name}: ${c.text.split(' ').length} words`).join(', ');
    console.log(`City pages unique text: ${words}`);
  }

  // noindex pages must not be in the sitemap.
  try {
    const sitemap = await readFile(join(DIST, 'sitemap-0.xml'), 'utf8');
    for (const p of noindexPaths) {
      if (sitemap.includes(`ibuy585.com${p}<`)) {
        console.error(`✗ sitemap includes noindex page ${p}`);
        failures++;
      }
    }
  } catch {
    console.error('✗ dist/sitemap-0.xml not found');
    failures++;
  }

  if (failures) {
    console.error(`\nContent check failed with ${failures} problem(s).`);
    process.exit(1);
  }
  console.log(`✓ Content check passed (${titles.size + noindexPaths.length} pages).`);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
