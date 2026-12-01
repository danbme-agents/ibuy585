import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRating, shouldUpdate } from './update-google-rating.mjs';

test('parses a valid Places response', () => {
  assert.deepEqual(parseRating({ rating: 4.96, userRatingCount: 23 }), { stars: 5, count: 23 });
  assert.deepEqual(parseRating({ rating: 4.8, userRatingCount: 40 }), { stars: 4.8, count: 40 });
});

test('rejects missing or invalid data', () => {
  assert.throws(() => parseRating({}), /rating/);
  assert.throws(() => parseRating({ rating: 5 }), /review count/);
  assert.throws(() => parseRating({ rating: 7, userRatingCount: 3 }), /rating/);
});

test('updates only on real changes and refuses big drops', () => {
  assert.equal(shouldUpdate({ stars: 5, count: 21 }, { stars: 5, count: 21 }).update, false);
  assert.equal(shouldUpdate({ stars: 5, count: 21 }, { stars: 5, count: 22 }).update, true);
  assert.equal(shouldUpdate({ stars: 5, count: 21 }, { stars: 4.9, count: 21 }).update, true);
  assert.equal(shouldUpdate({ stars: 5, count: 21 }, { stars: 5, count: 3 }).update, false);
});
