/**
 * Server-side validation for seller leads. Pure functions (no platform APIs) so they can be
 * unit-tested with `node --test` and reused if the site ever moves hosts.
 */

export type LeadInput = {
  address: string;
  name: string;
  phone: string; // normalized to E.164, e.g. +13215551234
  email: string; // may be empty
  consent: true;
  pageUrl: string;
  attribution: unknown;
};

export type ValidationResult =
  | { ok: true; lead: LeadInput }
  | { ok: false; reason: 'invalid'; errors: string[] }
  | { ok: false; reason: 'spam' };

/** Submissions faster than this are almost certainly bots. */
export const MIN_ELAPSED_MS = 2500;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Returns +1XXXXXXXXXX for valid US numbers, otherwise null. */
export function normalizeUsPhone(raw: string): string | null {
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) digits = digits.slice(1);
  if (digits.length !== 10) return null;
  // NANP: area code and exchange can't start with 0 or 1.
  if (/^[01]/.test(digits) || /^[01]/.test(digits.slice(3))) return null;
  return `+1${digits}`;
}

export function validateLead(body: unknown): ValidationResult {
  if (!body || typeof body !== 'object') return { ok: false, reason: 'invalid', errors: ['body'] };
  const b = body as Record<string, unknown>;

  // Spam signals: honeypot filled, or submitted impossibly fast.
  if (str(b.website, 200) !== '') return { ok: false, reason: 'spam' };
  if (typeof b.elapsedMs === 'number' && b.elapsedMs < MIN_ELAPSED_MS) return { ok: false, reason: 'spam' };

  const errors: string[] = [];
  const address = str(b.address, 200);
  const name = str(b.name, 100);
  const phone = normalizeUsPhone(str(b.phone, 30));
  const email = str(b.email, 200).toLowerCase();

  if (address.length < 8) errors.push('address');
  if (name.length < 2) errors.push('name');
  if (!phone) errors.push('phone');
  if (email && !EMAIL_RE.test(email)) errors.push('email');
  if (b.consent !== true) errors.push('consent');
  if (errors.length) return { ok: false, reason: 'invalid', errors };

  const pageUrl = str(b.pageUrl, 300);
  // Attribution is untrusted and only stored for reporting; cap its size.
  const attribution = JSON.stringify(b.attribution ?? {}).length <= 4000 ? b.attribution ?? {} : {};

  return { ok: true, lead: { address, name, phone: phone!, email, consent: true, pageUrl, attribution } };
}
