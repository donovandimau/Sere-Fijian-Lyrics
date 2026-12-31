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
  for (const f of ['index', 'films', 'practice', 'studio']) assert.match(read(f + '.html'), /dimau-companion\.js\?v=20261228-headphones2/, f);
});
test('calm motion and the dock side do not draw the picture again', () => {
  assert.match(js, /if \(!this\.shown\) \{[^\n]*\n\s+this\.shown = true;/);
  assert.equal(js.match(/avatarSvg\(/g).length, 2, 'made in one place, used in one place');
});
test('there are no cartoon characters, and no setting to choose one', () => {
  assert.doesNotMatch(js, /avatar-choice|class="eyes"|flippers|class="wing"/);
  assert.match(js, /const AVATARS = \['headphones'\];/);
  assert.match(js, /class="side-choice"/); assert.match(js, /class="calm-choice"/);
});
test('a cartoon picked earlier is forgotten; where the helper sits is kept', () => {
  const read1 = new Function("const AVATARS = ['headphones'];" + js.match(/function safePreferences[\s\S]*?\n}/)[0] + ';return safePreferences')();
  assert.deepEqual(read1({ avatar: 'turtle', side: 'left', calm: true, x: 20, y: 90 }), { avatar: null, calm: true, side: 'left', x: 20, y: 90 });
});
test('the name stands above the role, and the header picture keeps still', () => {
  const css = read('dimau-companion.css');
  assert.match(css, /^\.identity \{ display:flex; flex-direction:column;/m);
  assert.match(css, /^\.portrait \.character[^{]*\{ animation:none; \}/m);
});
