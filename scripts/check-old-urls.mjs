#!/usr/bin/env node
/**
 * Checks that every old WordPress URL still works on the new site (200, or a 301 to a 200 page).
 * Usage: npm run preview (in another terminal), then: npm run test:old-urls [baseUrl]
 */
import { readFile } from 'node:fs/promises';

const base = process.argv[2] ?? 'http://127.0.0.1:8787';
const list = (await readFile(new URL('./old-urls.txt', import.meta.url), 'utf8'))
  .split('\n')
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'));

let failures = 0;
for (const line of list) {
  const [path, flag] = line.split(/\s+/);
  const res = await fetch(base + path, { redirect: 'manual' });
  let status = `${res.status}`;
  let ok = res.status === 200;
  if (res.status === 301 || res.status === 308) {
    const target = new URL(res.headers.get('location'), base);
    const final = await fetch(target, { redirect: 'manual' });
    status += ` -> ${target.pathname} (${final.status})`;
    ok = final.status === 200;
  }
  if (flag === 'gone' && res.status === 404) ok = true;
  if (!ok) failures++;
  console.log(`${ok ? '✓' : '✗'} ${path}  ${status}`);
}
console.log(failures ? `\n${failures} old URL(s) broken.` : `\nAll ${list.length} old URLs work.`);
process.exit(failures ? 1 : 0);
