/**
 * Cloudflare Worker entry point. Static pages are served directly from ./dist by Cloudflare;
 * this code only runs for /api/* (see run_worker_first in wrangler.jsonc).
 *
 * Leads: validated, saved to the D1 backup table, then sent to REsimpli (worker/leads.ts).
 * A cron trigger retries any lead REsimpli could not accept right away.
 */
import { validateLead } from './validate.ts';
import { deliverLead, retryPendingLeads, type LeadsEnv } from './leads.ts';

export interface Env extends LeadsEnv {
  /** Cloudflare rate limiting binding (wrangler.jsonc "ratelimits"). */
  LEAD_RATE_LIMIT?: { limit(options: { key: string }): Promise<{ success: boolean }> };
  ASSETS: Fetcher;
  /** "true" only in local development: logs leads instead of delivering them. */
  LEAD_DEV_MODE?: string;
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

async function handleLead(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  // Only accept same-origin JSON submissions.
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ error: 'forbidden' }, 403);
  if (!request.headers.get('content-type')?.includes('application/json')) return json({ error: 'unsupported' }, 415);
  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > 10_000) return json({ error: 'too_large' }, 413);

  if (env.LEAD_RATE_LIMIT) {
    const { success } = await env.LEAD_RATE_LIMIT.limit({ key: request.headers.get('cf-connecting-ip') ?? 'unknown' });
    if (!success) return json({ error: 'rate_limited' }, 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }

  const result = validateLead(body);
  // Pretend success to bots so they don't adapt; nothing is stored or sent.
  if (!result.ok && result.reason === 'spam') return json({ ok: true });
  if (!result.ok) return json({ error: 'invalid', fields: result.errors }, 422);

  if (env.LEAD_DEV_MODE === 'true') {
    console.log('[DEV] lead received', JSON.stringify(result.lead));
    return json({ ok: true, dev: true });
  }

  const outcome = await deliverLead(env, result.lead);
  if (outcome === 'failed') return json({ error: 'delivery_failed' }, 503);
  return json({ ok: true });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    // Google Ads landing address from WordPress: homepage tagged utm_source=ppc. Keeps gclid and any other
    // parameters the ad adds (a plain _redirects rule could drop them).
    if (url.pathname === '/ppc' || url.pathname === '/ppc/') {
      const to = new URL('/', url);
      to.search = url.search;
      if (!to.searchParams.has('utm_source')) to.searchParams.set('utm_source', 'ppc');
      return Response.redirect(to.toString(), 301);
    }
    if (url.pathname === '/api/lead' || url.pathname === '/api/lead/') return handleLead(request, env);
    if (url.pathname === '/api/status/') {
      // Setup check: says only whether each setting is present, never its value.
      // Lead counts by delivery status (no lead details), plus the latest error if any.
      let leads: Record<string, number> | null = null;
      let lastError: string | null = null;
      try {
        const { results } = await env.LEADS_DB!.prepare('SELECT status, COUNT(*) AS n FROM leads GROUP BY status').all<{ status: string; n: number }>();
        leads = Object.fromEntries(results.map((r) => [r.status, r.n]));
        const err = await env.LEADS_DB!.prepare("SELECT last_error FROM leads WHERE status = 'failed' ORDER BY updated_at DESC LIMIT 1").first<{ last_error: string }>();
        lastError = err?.last_error?.slice(0, 200) ?? null;
      } catch {
        /* table not created yet */
      }
      return json({ resimpliKey: Boolean(env.RESIMPLI_API_KEY), leadsDb: Boolean(env.LEADS_DB), leads, lastFailure: lastError });
    }
    if (url.pathname.startsWith('/api/')) return json({ error: 'not_found' }, 404);
    return env.ASSETS.fetch(request);
  },
  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(retryPendingLeads(env));
  },
} satisfies ExportedHandler<Env>;
