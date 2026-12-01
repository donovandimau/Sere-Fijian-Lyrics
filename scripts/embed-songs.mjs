#!/usr/bin/env node
/**
 * Embeds every Sere song (songs.js) and catalogue entry (catalogue.js) for search
 * by meaning, on this PC with a local Ollama (free):
 *
 *   ollama pull qwen3-embedding:0.6b
 *   node scripts/embed-songs.mjs          new or changed songs only
 *   node scripts/embed-songs.mjs --all    everything again (about a minute on a CPU)
 *
 * Writes worker/meaning/vectors.bin (int8, DIMS per song) and worker/meaning/meta.json,
 * both committed: the Worker imports them, so the Cloudflare build needs no extra step.
 * Run it again after adding or editing songs; until then a new song is found only by words.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadSongs } from './load-songs.mjs';
import { DIMS, MODEL_LOCAL, quantise, songDoc, textHash } from '../worker/semantic.js';

const root = process.cwd();
const out = join(root, 'worker', 'meaning');
const metaFile = join(out, 'meta.json');
const binFile = join(out, 'vectors.bin');
const OLLAMA = process.env.OLLAMA_URL ?? 'http://localhost:11434';
const all = process.argv.includes('--all');
const BATCH = 16;

const kept = new Map();
if (!all && existsSync(metaFile) && existsSync(binFile)) {
  const meta = JSON.parse(readFileSync(metaFile, 'utf8'));
  const bin = new Int8Array(readFileSync(binFile).buffer.slice(0));
  if (meta.model === MODEL_LOCAL && meta.dims === DIMS) {
    meta.ids.forEach((id, r) => kept.set(`${id}|${meta.hashes[r]}`, { id, hash: meta.hashes[r], q: bin.slice(r * DIMS, (r + 1) * DIMS), scale: meta.scales[r] }));
  }
}

const jobs = loadSongs(root).map(({ song, cat }) => {
  const doc = songDoc(song, cat);
  return { id: song.id, hash: textHash(doc), doc };
});
const todo = jobs.filter(job => !kept.has(`${job.id}|${job.hash}`));
console.log(`${jobs.length} songs; ${jobs.length - todo.length} already embedded, ${todo.length} to embed`);

async function embed(texts) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(`${OLLAMA}/api/embed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: MODEL_LOCAL, input: texts, truncate: true, keep_alive: '10m', options: { num_ctx: 2048 } }),
      });
      if (!res.ok) throw new Error(`Ollama HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
      return (await res.json()).embeddings;
    } catch (error) {
      if (attempt >= 3) throw error;
      await new Promise(resolve => setTimeout(resolve, 3000 * attempt));
    }
  }
}

const done = new Map();
const started = Date.now();
for (let i = 0; i < todo.length; i += BATCH) {
  const batch = todo.slice(i, i + BATCH);
  const vectors = await embed(batch.map(job => job.doc));
  batch.forEach((job, k) => done.set(`${job.id}|${job.hash}`, { id: job.id, hash: job.hash, ...quantise(vectors[k] ?? []) }));
  const n = Math.min(i + BATCH, todo.length);
  if ((i / BATCH) % 10 === 0 || n === todo.length) console.log(`  ${n}/${todo.length} (${Math.round((Date.now() - started) / 1000)} s)`);
}

const rows = jobs.map(job => kept.get(`${job.id}|${job.hash}`) ?? done.get(`${job.id}|${job.hash}`)).filter(Boolean);
const bin = new Int8Array(rows.length * DIMS);
rows.forEach((row, r) => bin.set(row.q, r * DIMS));
mkdirSync(out, { recursive: true });
writeFileSync(binFile, bin);
const meta = {
  model: MODEL_LOCAL, dims: DIMS, version: textHash(rows.map(row => row.id + row.hash).join()),
  ids: rows.map(row => row.id), hashes: rows.map(row => row.hash), scales: rows.map(row => row.scale),
};
writeFileSync(metaFile, JSON.stringify(meta) + '\n');
console.log(`wrote ${rows.length} vectors to worker/meaning/`);
