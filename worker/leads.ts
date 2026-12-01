/**
 * Lead delivery: every valid lead is saved to the D1 backup table first, then sent to REsimpli.
 * If REsimpli is down, the lead stays "pending" and the cron trigger (wrangler.jsonc, every
 * 15 minutes) retries it, so a lead is never lost. Sent rows are purged after 90 days.
 *
 * Look at the backup in the Cloudflare dashboard: Storage & Databases → D1 → ibuy585-leads
 * → Console:  SELECT received_at, status, last_error FROM leads ORDER BY received_at DESC LIMIT 20;
 */
import type { LeadInput } from './validate.ts';
import { buildResimpliLead, createResimpliLead, type ResimpliResult } from './resimpli.ts';

export interface LeadsEnv {
  LEADS_DB?: D1Database;
  RESIMPLI_API_KEY?: string;
}

/** Cron retries stop after this many attempts (~12 hours); the row is then marked "failed". */
const MAX_ATTEMPTS = 48;

let schemaReady = false;
async function ensureSchema(db: D1Database) {
  if (schemaReady) return;
  await db.exec(
    'CREATE TABLE IF NOT EXISTS leads (id TEXT PRIMARY KEY, received_at TEXT NOT NULL, payload TEXT NOT NULL, status TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, last_error TEXT, resimpli_id TEXT, updated_at TEXT NOT NULL)',
  );
  await db.exec('CREATE INDEX IF NOT EXISTS leads_status ON leads (status, received_at)');
  schemaReady = true;
}

export type DeliveryOutcome = 'sent' | 'queued' | 'failed';

/**
 * Returns "sent" (in REsimpli), "queued" (saved, will retry) or "failed" (could not be saved or
 * sent; the visitor should be asked to call).
 */
export async function deliverLead(env: LeadsEnv, lead: LeadInput): Promise<DeliveryOutcome> {
  const id = crypto.randomUUID();
  const now = new Date();
  const payload = buildResimpliLead(lead, now);

  let saved = false;
  if (env.LEADS_DB) {
    try {
      await ensureSchema(env.LEADS_DB);
      await env.LEADS_DB.prepare('INSERT INTO leads (id, received_at, payload, status, updated_at) VALUES (?, ?, ?, ?, ?)')
        .bind(id, now.toISOString(), JSON.stringify(payload), 'pending', now.toISOString())
        .run();
      saved = true;
    } catch (err) {
      console.error('Lead backup write failed', String(err));
    }
  }

  if (!env.RESIMPLI_API_KEY) {
    console.error('RESIMPLI_API_KEY missing; lead', saved ? 'saved for retry' : 'NOT saved', id);
    return saved ? 'queued' : 'failed';
  }

  const result = await createResimpliLead(env.RESIMPLI_API_KEY, payload);
  if (saved) await record(env.LEADS_DB!, id, result.ok ? 'sent' : result.retryable ? 'pending' : 'failed', result);
  if (result.ok) return 'sent';
  console.error('REsimpli delivery failed', id, result.error);
  // Rejected outright (e.g. bad data): show the visitor the "please call us" message.
  return saved && result.retryable ? 'queued' : 'failed';
}

async function record(db: D1Database, id: string, status: string, result: ResimpliResult) {
  try {
    await db
      .prepare('UPDATE leads SET status = ?, attempts = attempts + 1, last_error = ?, resimpli_id = ?, updated_at = ? WHERE id = ?')
      .bind(status, result.ok ? null : result.error, result.ok ? result.id : null, new Date().toISOString(), id)
      .run();
  } catch (err) {
    console.error('Lead backup update failed', id, String(err));
  }
}

/** Cron: retry pending leads, give up after MAX_ATTEMPTS, purge old sent rows. */
export async function retryPendingLeads(env: LeadsEnv): Promise<void> {
  if (!env.LEADS_DB || !env.RESIMPLI_API_KEY) return;
  const db = env.LEADS_DB;
  await ensureSchema(db);
  const { results } = await db
    .prepare("SELECT id, payload, attempts FROM leads WHERE status = 'pending' ORDER BY received_at LIMIT 20")
    .all<{ id: string; payload: string; attempts: number }>();
  for (const row of results) {
    const result = await createResimpliLead(env.RESIMPLI_API_KEY, JSON.parse(row.payload));
    const status = result.ok ? 'sent' : !result.retryable || row.attempts + 1 >= MAX_ATTEMPTS ? 'failed' : 'pending';
    await record(db, row.id, status, result);
    if (status === 'failed') console.error('Lead permanently failed; enter it in REsimpli by hand', row.id, !result.ok && result.error);
  }
  await db.prepare("DELETE FROM leads WHERE status = 'sent' AND received_at < ?").bind(new Date(Date.now() - 90 * 864e5).toISOString()).run();
}
