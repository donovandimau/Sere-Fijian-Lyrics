// 15 Dec 2026: the all-Dimau-apps picture row comes first under the header, then Sere's own Discover deck;
// the choir photo carries its words (owner: "All text should be on images"), never cropped.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('the apps row loads from dimaugroup.com and sits above the Discover deck',()=>{
  const html=read('index.html');
  assert.match(html,/<script src="https:\/\/dimaugroup\.com\/apps-row\.js" defer><\/script>/);
  const row=html.indexOf('<div data-dimau-apps-row data-current="sere"></div>');
  assert.ok(row>0 && row<html.indexOf('id="sereDeck"'));
  assert.ok(row>html.indexOf('</header>'));
});
test('the songbook words sit on the choir photo, which keeps its own 2:1 shape',()=>{
  const html=read('index.html'), css=read('style.css');
  assert.match(html,/<figure class="hero-photo"><img [^>]*width="1536" height="768"[^>]*><figcaption class="hero-words">\s*<h1>Fijian songbook<\/h1>/);
  assert.match(css,/\.hero-photo img\{display:block;width:100%;height:auto;aspect-ratio:2\/1/);
  assert.doesNotMatch(css,/\.hero-photo img\{[^}]*object-fit:cover/);
});
