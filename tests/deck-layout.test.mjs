import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('Sere reserves the desktop guide column and the centred photo deck fills its grid cell', () => {
  const css = read('sere-still.css');
  assert.match(css, /\.discover #sereDeck\{width:100%;min-width:0\}/);
  const wide = css.slice(css.indexOf('@media (min-width:980px)'));
  assert.ok(wide.includes('html:not(.sere-no-guide)'));
  assert.ok(wide.includes('grid-template-columns:minmax(0,1.1fr) minmax(0,1fr)'));
  assert.ok(wide.includes(':not(:has([data-dimau-topic-panel]))::after{grid-area:1/2/3/3}'));
  assert.ok(wide.includes('.dd-dots{grid-area:2/1}'));
});
