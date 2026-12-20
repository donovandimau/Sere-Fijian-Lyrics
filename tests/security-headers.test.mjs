// Baseline browser security headers on every page (owner-approved fix, 20 Dec 2026 security audit).
// Cloudflare applies _headers rules sorted by their path text, so this test works out the headers
// each page really gets in that order: '! Header' detaches, a repeated header joins with ', '.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const HEADERS_FILE = new URL('../cloudflare/_headers', import.meta.url);
const EXPECT = { pages: ['/', '/index.html', '/films.html', '/practice.html', '/studio.html', '/app.js'], frameAncestors: "frame-ancestors 'self' https://ops.dimau-fintech.com", referrer: 'strict-origin-when-cross-origin' };

function parseRules(text) {
  const rules = [];
  let cur = null;
  for (const raw of text.replace(/\r\n/g, '\n').split('\n')) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    if (!/^\s/.test(raw)) { cur = { path: raw.trim(), lines: [] }; rules.push(cur); continue; }
    cur.lines.push(raw.trim());
  }
  return rules;
}

function matches(pattern, url) {
  const p = pattern.replace(/^https:\/\/[^/]+/, '');
  const re = new RegExp('^' + p.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$');
  return re.test(url);
}

function effective(rules, url) {
  const out = new Map();
  for (const r of [...rules].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0))) {
    if (!matches(r.path, url)) continue;
    for (const line of r.lines) {
      if (line.startsWith('!')) { out.delete(line.slice(1).trim().toLowerCase()); continue; }
      const i = line.indexOf(':');
      const k = line.slice(0, i).trim().toLowerCase();
      const v = line.slice(i + 1).trim();
      out.set(k, out.has(k) ? out.get(k) + ', ' + v : v);
    }
  }
  return out;
}

const rules = parseRules(readFileSync(HEADERS_FILE, 'utf8'));

test('no two _headers rules share the same path (wrangler would drop one)', () => {
  const paths = rules.map((r) => r.path);
  assert.deepEqual(paths, [...new Set(paths)]);
});

for (const page of EXPECT.pages) {
  test(`${page}: clickjacking guard, nosniff and referrer policy`, () => {
    const h = effective(rules, page);
    const csp = h.get('content-security-policy') || '';
    assert.ok(csp, 'Content-Security-Policy is sent');
    assert.ok(!csp.includes(', '), 'exactly one Content-Security-Policy value (no joined copies)');
    const fa = csp.split(';').map((s) => s.trim()).filter((s) => s.startsWith('frame-ancestors'));
    assert.equal(fa.length, 1, 'exactly one frame-ancestors directive');
    assert.equal(fa[0], EXPECT.frameAncestors);
    assert.equal(h.get('x-content-type-options'), 'nosniff');
    assert.equal(h.get('referrer-policy'), EXPECT.referrer);
  });
}
