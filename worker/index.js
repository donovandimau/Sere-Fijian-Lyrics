/**
 * Sere's only server code: GET /api/meaning?q=... returns the ids of the songs
 * closest in meaning to a search. Every other path is a static file, served before
 * this runs (assets.run_worker_first is /api/* only).
 *
 * Songs were embedded on Donovan's PC with Ollama (scripts/embed-songs.mjs); only
 * the short search is embedded here, with the same model on Workers AI.
 * The reply is ids and scores, never song text. No search is logged or stored;
 * repeats are answered from the edge cache.
 */
import vectors from './meaning/vectors.bin';
import meta from './meaning/meta.json';
import { meaningAllowed } from './limit.mjs';
export { StrictLimit } from './strict-limit.mjs';
import { ANSWER_VERSION, MAX_QUESTION, MIN_SCORE, MODEL_CLOUD, normaliseQuestion, prepare, queryText, rank } from './semantic.js';

const rows = new Int8Array(vectors);
const headers = {
  'Content-Type': 'application/json; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex',
};
const reply = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...headers, ...extra } });

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/meaning') return env.ASSETS.fetch(request);
    if (request.method !== 'GET') return reply({ error: 'method_not_allowed' }, 405, { Allow: 'GET' });

    const raw = url.searchParams.get('q') ?? '';
    const q = normaliseQuestion(raw);
    if (q.length < 3 || raw.length > MAX_QUESTION * 2) return reply({ error: 'question_length', min: 3, max: MAX_QUESTION }, 400);

    const cacheKey = new Request(`${url.origin}/api/meaning?v=${meta.version}-${ANSWER_VERSION}&q=${encodeURIComponent(q)}`);
    const cache = caches.default;
    const hit = await cache.match(cacheKey);
    if (hit) return hit;
    if (!(await meaningAllowed(request, env))) return reply({ error: 'too_many_requests' }, 429, { 'Retry-After': '60', 'Cache-Control': 'no-store' });

    let vector;
    try {
      vector = (await env.AI.run(MODEL_CLOUD, { text: [queryText(q)] })).data?.[0];
      if (!Array.isArray(vector) || vector.length < meta.dims) throw new Error('bad embedding');
    } catch {
      return reply({ error: 'meaning_search_unavailable' }, 503, { 'Cache-Control': 'no-store' });
    }

    const results = rank(prepare(vector), rows, meta.scales, 12)
      .filter(({ score }) => score >= MIN_SCORE)
      .map(({ r, score }) => ({ id: meta.ids[r] ?? '', score: Math.round(score * 1000) / 1000 }));
    const res = reply({ model: meta.model, results }, 200, { 'Cache-Control': 'public, max-age=86400' });
    ctx.waitUntil(cache.put(cacheKey, res.clone()));
    return res;
  },
};
