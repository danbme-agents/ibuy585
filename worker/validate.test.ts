import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeUsPhone, validateLead } from './validate.ts';

const good = {
  address: '123 Main St, Rochester, NY 14614',
  name: 'Jane Seller',
  phone: '(321) 555-0142',
  email: 'Jane@Example.com',
  consent: true,
  website: '',
  elapsedMs: 15000,
  pageUrl: '/',
  attribution: { first: { params: { gclid: 'abc' } } },
};

test('accepts a valid lead and normalizes phone and email', () => {
  const r = validateLead(good);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.lead.phone, '+13215550142');
    assert.equal(r.lead.email, 'jane@example.com');
  }
});

test('email is optional', () => {
  assert.equal(validateLead({ ...good, email: '' }).ok, true);
});

test('rejects missing consent, bad phone, short address', () => {
  const r = validateLead({ ...good, consent: false, phone: '555', address: 'x' });
  assert.deepEqual(r, { ok: false, reason: 'invalid', errors: ['address', 'phone', 'consent'] });
});

test('flags honeypot and too-fast submissions as spam', () => {
  assert.deepEqual(validateLead({ ...good, website: 'http://spam' }), { ok: false, reason: 'spam' });
  assert.deepEqual(validateLead({ ...good, elapsedMs: 300 }), { ok: false, reason: 'spam' });
});

test('rejects non-object bodies', () => {
  assert.equal(validateLead(null).ok, false);
  assert.equal(validateLead('hello').ok, false);
});

test('normalizeUsPhone', () => {
  assert.equal(normalizeUsPhone('321.334.4300'), '+13213344300');
  assert.equal(normalizeUsPhone('+1 (321) 334-4300'), '+13213344300');
  assert.equal(normalizeUsPhone('123-456-7890'), null); // area code can't start with 1
  assert.equal(normalizeUsPhone('321-061-2007'), null); // exchange can't start with 0
  assert.equal(normalizeUsPhone('12345'), null);
});

test('drops oversized attribution instead of failing the lead', () => {
  const r = validateLead({ ...good, attribution: { junk: 'x'.repeat(5000) } });
  assert.equal(r.ok, true);
  if (r.ok) assert.deepEqual(r.lead.attribution, {});
});
