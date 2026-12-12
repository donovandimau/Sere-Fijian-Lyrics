import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('clear remains outside the collapsed collection',()=>{
  assert.match(read('index.html'), /<\/details>\s*<button id="clear-filters"/);
});
test('desktop songbook padding is scoped away from phones',()=>{
  assert.match(read('style.css'), /@media\(min-width:641px\)\{\.hero\{padding:1\.4rem 0 1rem\}\}/);
});
