/**
 * REsimpli Open API v6 (https://developer.resimpli.com). Builds the "create lead" payload from a
 * validated website lead and sends it. The payload builder is pure so it can be unit-tested.
 *
 * Where website leads go (chosen by Dan, 2026-12-01). IDs come from the account's lookup lists
 * (marketingCampaignList, marketList, getPipelineList). They are not secrets.
 */
import type { LeadInput } from './validate.ts';

export const RESIMPLI_BASE = 'https://api.resimpli.com/api/v6/openapi';

export const RESIMPLI_ROUTING = {
  /** Campaign "ROC Website" (created by Dan for iBuy585 website leads, 2026-12-01). */
  marketingCampignId: '6b0efab5bf6eb17d72a1dc85',
  /** Market "Primary Market" (where the account's Rochester leads live). */
  marketId: '65cb98e418a5990035324bb8',
  /** Pipeline "Active Leads". */
  pipelineId: '6aa4dd0dd18014f8fc6466fc',
  /** Status "New Leads" in Active Leads. */
  mainStatusId: '6aa4dd0dd18014f8fc6466fd',
} as const;

type Touch = { params?: Record<string, unknown>; landingPage?: unknown; referrer?: unknown };

/** One readable line describing how the visitor found us, e.g. "Google Ads (gclid) · landed on /". */
export function describeSource(attribution: unknown): string {
  const a = (attribution && typeof attribution === 'object' ? attribution : {}) as { first?: Touch; last?: Touch };
  const describe = (t?: Touch) => {
    if (!t) return '';
    const p = (t.params ?? {}) as Record<string, string>;
    let channel = '';
    if (p.gclid || p.gbraid || p.wbraid) channel = 'Google Ads';
    else if (p.msclkid) channel = 'Microsoft Ads';
    else if (p.fbclid) channel = 'Facebook/Instagram';
    else if (p.utm_source) channel = [p.utm_source, p.utm_medium].filter(Boolean).join(' / ');
    else if (typeof t.referrer === 'string' && t.referrer) {
      try {
        channel = `Referral from ${new URL(t.referrer).hostname}`;
      } catch {
        channel = 'Referral';
      }
    }
    const extras = [p.utm_campaign && `campaign: ${p.utm_campaign}`, (p.keyword || p.utm_term) && `keyword: ${p.keyword || p.utm_term}`]
      .filter(Boolean)
      .join(', ');
    const landing = typeof t.landingPage === 'string' ? ` · landed on ${t.landingPage}` : '';
    return `${channel || 'Direct / organic'}${extras ? ` (${extras})` : ''}${landing}`;
  };
  const first = describe(a.first);
  const last = describe(a.last);
  if (!first && !last) return 'Direct / organic search (no tracking info)';
  if (!last || last === first) return first || last;
  return `First visit: ${first}. Latest visit: ${last}`;
}

export function buildResimpliLead(lead: LeadInput, receivedAt: Date) {
  const [firstName, ...rest] = lead.name.split(/\s+/);
  const comment = [
    'Website lead: ibuy585.com offer form.',
    `Source: ${describeSource(lead.attribution)}.`,
    lead.pageUrl ? `Form page: ${lead.pageUrl}` : '',
    `SMS consent checkbox checked on the form at ${receivedAt.toISOString()}.`,
  ]
    .filter(Boolean)
    .join('\n');

  return {
    contactDetails: {
      firstName,
      ...(rest.length ? { lastName: rest.join(' ') } : {}),
      // REsimpli wants a 10-digit number; validate.ts stores +1XXXXXXXXXX.
      phoneNumbers: [{ phoneNumber: lead.phone.replace(/^\+1/, ''), isPrimary: true }],
      ...(lead.email ? { emails: [{ email: lead.email, isPrimary: true }] } : {}),
    },
    propertyType: 'residential' as const,
    address: lead.address,
    ...RESIMPLI_ROUTING,
    comment,
  };
}

export type ResimpliResult = { ok: true; id: string | null } | { ok: false; retryable: boolean; error: string };

/** Sends one lead. Retries network errors and 5xx/429 up to twice within the request. */
export async function sendToResimpli(apiKey: string, payload: unknown): Promise<ResimpliResult> {
  let last: ResimpliResult = { ok: false, retryable: true, error: 'not_attempted' };
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, attempt * 700));
    try {
      const res = await fetch(`${RESIMPLI_BASE}/lead/add`, {
        method: 'POST',
        headers: { Authorization: apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10_000),
      });
      const text = await res.text();
      let body: { statusCode?: number; type?: string; message?: string; data?: { _id?: string; leadId?: string } } = {};
      try {
        body = JSON.parse(text);
      } catch {
        /* non-JSON error page */
      }
      const status = body.statusCode ?? res.status;
      if (res.ok && status < 300 && body.type !== 'ERROR') {
        return { ok: true, id: body.data?._id ?? body.data?.leadId ?? null };
      }
      const retryable = res.status >= 500 || res.status === 429 || status >= 500;
      last = { ok: false, retryable, error: `${res.status}/${status}: ${(body.message ?? text).slice(0, 300)}` };
      if (!retryable) return last;
    } catch (err) {
      last = { ok: false, retryable: true, error: `network: ${String(err).slice(0, 200)}` };
    }
  }
  return last;
}

/** REsimpli refuses a new lead whose address already belongs to an existing property/lead. */
export const isDuplicateAddressError = (error: string) => /already associated/i.test(error);

/** Same lead without the address field; the address moves to the top of the comment with a warning. */
export function withoutAddress<T extends { address?: string; comment: string }>(payload: T) {
  const { address, ...rest } = payload;
  return {
    ...rest,
    comment: `⚠ RETURNING ADDRESS: ${address} is already in REsimpli (another lead or property). Check the existing record and merge if needed.\n${payload.comment}`,
  };
}

/**
 * Creates the lead. If REsimpli refuses because the address already exists (common with
 * direct-mail addresses), sends it again without the address so the seller still lands in New Leads.
 */
export async function createResimpliLead(apiKey: string, payload: ReturnType<typeof buildResimpliLead>): Promise<ResimpliResult> {
  const first = await sendToResimpli(apiKey, payload);
  if (first.ok || !isDuplicateAddressError(first.error)) return first;
  return sendToResimpli(apiKey, withoutAddress(payload));
}
