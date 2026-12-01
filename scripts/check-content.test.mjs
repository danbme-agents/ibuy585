import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkPage, internalLinks, overlap } from './check-content.mjs';

const page = (body, { title = 'Good Title', meta = 'A fine description.' } = {}) =>
  `<html><head><title>${title}</title><meta name="description" content="${meta}"></head><body>${body}</body></html>`;

test('clean page passes', () => {
  assert.deepEqual(checkPage(page('<h1>Hello</h1><p>We buy houses.</p>')).problems, []);
});

test('flags banned claims in visible text, not in scripts', () => {
  assert.match(checkPage(page('<h1>x</h1><p>We pay TOP DOLLAR!</p>')).problems.join(), /top dollar/);
  assert.deepEqual(checkPage(page('<h1>x</h1><script>var guarantee=1</script>')).problems, []);
});

test('requires exactly one h1', () => {
  assert.match(checkPage(page('<h1>a</h1><h1>b</h1>')).problems.join(), /expected 1 <h1>, found 2/);
  assert.match(checkPage(page('<h2>a</h2>')).problems.join(), /found 0/);
});

test('flags long titles and missing descriptions', () => {
  assert.match(checkPage(page('<h1>a</h1>', { title: 'x'.repeat(70) })).problems.join(), /title too long/);
  assert.match(checkPage(page('<h1>a</h1>', { meta: '' })).problems.join(), /missing meta/);
});

test('extracts internal links, ignoring anchors, external and API links', () => {
  const html = '<a href="/faq/">a</a><a href="/#get-offer">b</a><a href="https://x.com/">c</a><a href="//cdn.x/y">d</a><a href="/api/lead">e</a><a href="/compare/#top">f</a>';
  assert.deepEqual(internalLinks(html), ['/faq/', '/', '/compare/']);
});

test('overlap detects city-swapped duplicates but not distinct text', () => {
  const tmpl = (c) => `selling a house in ${c} is easy because we buy houses in ${c} as-is with no repairs and no showings at all`;
  assert.ok(overlap(tmpl('clermont'), tmpl('leesburg'), 'clermont', 'leesburg') > 0.9);
  const a = 'clermont has rolling hills and a chain of lakes with many new subdivisions near downtown';
  const b = 'titusville sits on the indian river lagoon near kennedy space center with older ranch homes';
  assert.equal(overlap(a, b), 0);
});
