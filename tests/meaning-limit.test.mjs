// Red team 20 Dec 2026: Workers AI meaning searches are limited per caller.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { meaningAllowed } from '../worker/limit.mjs';

const req = new Request('https://sere.dimau-fintech.com/api/meaning?q=love', { headers: { 'cf-connecting-ip': '203.0.113.9', 'x-forwarded-for': '1.2.3.4' } });
test('keyed on the address Cloudflare saw, and refused past the limit', async () => {
  const keys = []; let ok = true;
  const env = { MEANING_LIMIT: { limit: async ({ key }) => { keys.push(key); return { success: ok }; } } };
  assert.equal(await meaningAllowed(req, env), true);
  ok = false; assert.equal(await meaningAllowed(req, env), false);
  assert.deepEqual(keys, ['203.0.113.9', '203.0.113.9']);
});
test('no binding or a failing binding lets the search through', async () => {
  assert.equal(await meaningAllowed(req, {}), true);
  assert.equal(await meaningAllowed(req, { MEANING_LIMIT: { limit: async () => { throw new Error('down'); } } }), true);
});
test('the Worker checks the limit after the cache and before Workers AI, and wrangler declares it', () => {
  const src = readFileSync(new URL('../worker/index.js', import.meta.url), 'utf8');
  const hit = src.indexOf('if (hit) return hit;'), gate = src.indexOf('meaningAllowed(request, env)'), ai = src.indexOf('env.AI.run(');
  assert.ok(hit > 0 && gate > hit && ai > gate);
  assert.match(readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8'), /"name": "MEANING_LIMIT", "namespace_id": "20261222", "simple": \{ "limit": 30, "period": 60 \}/);
});
