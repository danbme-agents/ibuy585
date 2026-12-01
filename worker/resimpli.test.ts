import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildResimpliLead, describeSource, isDuplicateAddressError, RESIMPLI_ROUTING, withoutAddress } from './resimpli.ts';

const lead = {
  address: '123 Main St, Rochester, NY 14614',
  name: 'Jane Q Seller',
  phone: '+13215550142',
  email: 'jane@example.com',
  consent: true as const,
  pageUrl: '/my-offer/',
  attribution: { first: { params: { gclid: 'abc', utm_campaign: 'orlando' }, landingPage: '/', referrer: '' } },
};

test('builds the REsimpli create-lead payload', () => {
  const p = buildResimpliLead(lead, new Date('2026-11-27T15:00:00Z'));
  assert.equal(p.contactDetails.firstName, 'Jane');
  assert.equal(p.contactDetails.lastName, 'Q Seller');
  assert.deepEqual(p.contactDetails.phoneNumbers, [{ phoneNumber: '3215550142', isPrimary: true }]);
  assert.deepEqual(p.contactDetails.emails, [{ email: 'jane@example.com', isPrimary: true }]);
  assert.equal(p.propertyType, 'residential');
  assert.equal(p.address, lead.address);
  assert.equal(p.marketingCampignId, RESIMPLI_ROUTING.marketingCampignId);
  assert.equal(p.mainStatusId, RESIMPLI_ROUTING.mainStatusId);
  assert.match(p.comment, /Google Ads \(campaign: orlando\) · landed on \//);
  assert.match(p.comment, /SMS consent checkbox checked on the form at 2026-11-27T15:00:00.000Z/);
});

test('omits empty optional fields', () => {
  const p = buildResimpliLead({ ...lead, name: 'Cher', email: '' }, new Date());
  assert.equal('lastName' in p.contactDetails, false);
  assert.equal('emails' in p.contactDetails, false);
});

test('describes lead sources', () => {
  assert.equal(describeSource({}), 'Direct / organic search (no tracking info)');
  assert.equal(describeSource({ first: { params: {}, landingPage: '/blog/', referrer: 'https://www.google.com/' } }), 'Referral from www.google.com · landed on /blog/');
  assert.match(
    describeSource({ first: { params: { fbclid: 'x' }, landingPage: '/' }, last: { params: { utm_source: 'newsletter', utm_medium: 'email' }, landingPage: '/faq/' } }),
    /^First visit: Facebook\/Instagram · landed on \/\. Latest visit: newsletter \/ email · landed on \/faq\/$/,
  );
});

test('duplicate address: resend without address, flagged in the comment', () => {
  assert.equal(isDuplicateAddressError('400/400: Address is already associated with other property.'), true);
  assert.equal(isDuplicateAddressError('400/400: phoneNumber is invalid'), false);
  const p = withoutAddress(buildResimpliLead(lead, new Date()));
  assert.equal('address' in p, false);
  assert.match(p.comment, /^⚠ RETURNING ADDRESS: 123 Main St, Rochester, NY 14614 is already in REsimpli/);
  assert.equal(p.marketingCampignId, RESIMPLI_ROUTING.marketingCampignId);
});
