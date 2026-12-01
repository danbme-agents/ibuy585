/**
 * Lead attribution: remembers how a visitor arrived (UTM tags, Google/Microsoft/Meta click IDs,
 * and the Google Ads ValueTrack parameters the old WordPress form captured) so it can be sent
 * with the lead. Stored in localStorage for 90 days. Never stores personal information.
 */

const KEY = 'osn_attribution_v1';
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;

/** Parameters we keep. Includes the legacy hidden-field names from the WordPress form. */
export const TRACKED_PARAMS = [
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
  'gclid', 'gbraid', 'wbraid', 'msclkid', 'fbclid',
  'source', 'campaignid', 'adgroupid', 'matchtype', 'device', 'keyword', 'adposition',
] as const;

export type Touch = {
  params: Partial<Record<(typeof TRACKED_PARAMS)[number], string>>;
  landingPage: string;
  referrer: string;
  at: number;
};

export type Attribution = { first?: Touch; last?: Touch };

function read(): Attribution {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const data = JSON.parse(raw) as Attribution;
    if (data.first && Date.now() - data.first.at > MAX_AGE_MS) return {};
    return data;
  } catch {
    return {};
  }
}

function write(data: Attribution) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* storage blocked (private mode); attribution is best-effort */
  }
}

function currentTouch(): Touch | null {
  const url = new URL(window.location.href);
  const params: Touch['params'] = {};
  for (const name of TRACKED_PARAMS) {
    const v = url.searchParams.get(name);
    if (v) params[name] = v.slice(0, 200);
  }
  const externalReferrer =
    document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer : '';
  if (Object.keys(params).length === 0 && !externalReferrer) return null;
  return { params, landingPage: url.pathname, referrer: externalReferrer.slice(0, 300), at: Date.now() };
}

export function getAttribution(): Attribution {
  return read();
}

// Record on every page load.
const touch = currentTouch();
const existing = read();
if (touch) {
  write({ first: existing.first ?? touch, last: touch });
} else if (!existing.first) {
  // Direct visit: still record the landing page once.
  write({ first: { params: {}, landingPage: window.location.pathname, referrer: '', at: Date.now() } });
}
