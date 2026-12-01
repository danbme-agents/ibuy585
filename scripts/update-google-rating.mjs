#!/usr/bin/env node
/**
 * Fetches the Google Business Profile rating and review count (Places API "New") and updates
 * src/data/google-rating.json when they change. Run daily by .github/workflows/update-google-rating.yml.
 *
 * Needs env GOOGLE_PLACES_API_KEY (a Google Cloud API key restricted to "Places API (New)").
 * Cost: one Place Details Enterprise request per run; Google includes 1,000 free per month.
 */
import { readFile, writeFile } from 'node:fs/promises';

export const PLACE_ID = 'ChIJp_mDkO_N1okRI8C9ppcGidk';
const DATA_FILE = new URL('../src/data/google-rating.json', import.meta.url);

/** Validates the API response. Returns { stars, count } or throws with a clear message. */
export function parseRating(body) {
  const stars = body?.rating;
  const count = body?.userRatingCount;
  if (typeof stars !== 'number' || stars < 1 || stars > 5) throw new Error(`Unexpected rating: ${JSON.stringify(stars)}`);
  if (!Number.isInteger(count) || count < 1) throw new Error(`Unexpected review count: ${JSON.stringify(count)}`);
  return { stars: Math.round(stars * 10) / 10, count };
}

/** Decides whether to write the new value. Large drops are refused as a safety check (likely an API glitch). */
export function shouldUpdate(current, next) {
  if (next.count < current.count * 0.8) return { update: false, reason: `count dropped ${current.count} -> ${next.count}; refusing (check manually)` };
  if (next.stars === current.stars && next.count === current.count) return { update: false, reason: 'unchanged' };
  return { update: true, reason: `${current.stars}★/${current.count} -> ${next.stars}★/${next.count}` };
}

async function main() {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) throw new Error('GOOGLE_PLACES_API_KEY is not set');
  const res = await fetch(`https://places.googleapis.com/v1/places/${PLACE_ID}`, {
    headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'rating,userRatingCount' },
  });
  if (!res.ok) throw new Error(`Places API ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const next = parseRating(await res.json());
  const current = JSON.parse(await readFile(DATA_FILE, 'utf8'));
  const decision = shouldUpdate(current, next);
  console.log(decision.reason);
  if (!decision.update) return;
  const data = { ...next, updatedAt: new Date().toISOString().slice(0, 10), source: 'google-places-api' };
  await writeFile(DATA_FILE, JSON.stringify(data, null, 2) + '\n');
  console.log('Updated', DATA_FILE.pathname);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
