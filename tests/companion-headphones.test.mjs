// 28 Dec 2026: Sere's helper shows real-looking headphones, never the purple cartoon face.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
const at = (f) => new URL('../' + f, import.meta.url), read = (f) => readFileSync(at(f), 'utf8');
const js = read('dimau-companion.js');
test('the helper uses the picture, which is in the site and small', () => {
  const photo = js.match(/headphones: \{ photo: '([\w-]+\.webp)'/)[1];
  assert.ok(statSync(at(photo)).size < 40000);
  assert.match(js, /profile\('sere', 'Sere', 'Sere', 'headphones'/);
});
test('the purple face is gone, and a lost picture gets plain headphones', () => {
  assert.doesNotMatch(js, /#d1b6ff|#62408e/);
  assert.match(js, /addEventListener\('error', \(\) => \{ picture\.parentNode\.innerHTML = shapes\.headphones\.plain/);
});
test('all four pages load the new helper', () => {
  for (const f of ['index', 'films', 'practice', 'studio']) assert.match(read(f + '.html'), /dimau-companion\.js\?v=20261228-headphones/, f);
});
