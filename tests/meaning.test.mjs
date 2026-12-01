// Search by meaning: shared helpers, and the committed vectors match the songs as they are now.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DIMS, MODEL_LOCAL, normaliseQuestion, prepare, quantise, queryText, rank, songDoc, textHash } from '../worker/semantic.js';
import { loadSongs } from '../scripts/load-songs.mjs';

test('quantised vectors rank like the originals', () => {
  const a = Array.from({ length: 1024 }, (_, i) => Math.sin(i));
  const b = Array.from({ length: 1024 }, (_, i) => Math.cos(i));
  const rows = new Int8Array(2 * DIMS);
  const qa = quantise(a), qb = quantise(b);
  rows.set(qa.q, 0); rows.set(qb.q, DIMS);
  const top = rank(prepare(a), rows, [qa.scale, qb.scale], 2);
  assert.equal(top[0].r, 0);
  assert.ok(Math.abs(top[0].score - 1) < 0.01, `self score ${top[0].score}`);
});

test('questions are normalised and carry the instruction', () => {
  assert.equal(normaliseQuestion('  A  Sad\nGoodbye '), 'a sad goodbye');
  assert.equal(normaliseQuestion('x'.repeat(500)).length, 160);
  assert.match(queryText('funeral'), /^Instruct: .+\nQuery: funeral$/);
});

test('song text: labels once each, translation and first Fijian lines for full songs', () => {
  const doc = songDoc({ title: 'Isa Lei', artist: 'Folk', type: 'Farewell', genre: 'farewell', translationEnglish: 'Isa, you are my only treasure\n\nMust you leave me', lyricsFijian: 'Isa Isa vulagi lasa dina' },
    { style: 'Folk song', genre: 'Traditional & folk', occasions: ['Farewell'] });
  assert.equal(doc, 'Isa Lei — Folk\nFolk song; Traditional & folk; Farewell\nIsa, you are my only treasure / Must you leave me\nIsa Isa vulagi lasa dina');
  assert.equal(songDoc({ title: 'Cibi', artist: 'War Dances', genre: 'unspecified (cibi)' }, {}), 'Cibi — War Dances\ncibi');
});

test('every song has a vector made from its current text (else run: node scripts/embed-songs.mjs)', () => {
  const meta = JSON.parse(readFileSync(new URL('../worker/meaning/meta.json', import.meta.url), 'utf8'));
  const bin = readFileSync(new URL('../worker/meaning/vectors.bin', import.meta.url));
  assert.equal(meta.model, MODEL_LOCAL);
  assert.equal(meta.dims, DIMS);
  assert.equal(bin.length, meta.ids.length * DIMS);
  assert.equal(meta.scales.length, meta.ids.length);
  const songs = loadSongs(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
  const have = new Map(meta.ids.map((id, r) => [id, meta.hashes[r]]));
  const stale = songs.filter(({ song, cat }) => have.get(song.id) !== textHash(songDoc(song, cat))).map(({ song }) => song.id);
  assert.deepEqual(stale, []);
  assert.equal(new Set(meta.ids).size, meta.ids.length, 'duplicate ids');
});
