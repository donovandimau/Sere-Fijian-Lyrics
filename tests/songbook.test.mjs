import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('the active filter reset stays outside the closed collection, including nested disclosures',()=>{
  const html=read('index.html');
  const start=html.indexOf('<details class="collection">');
  const clear=html.indexOf('<button id="clear-filters"');
  assert.ok(start>=0 && clear>start);
  const prefix=html.slice(start,clear);
  let depth=0;
  for (const [tag] of prefix.matchAll(/<\/?details\b[^>]*>/g)) {
    depth+=tag.startsWith('</') ? -1 : 1;
    assert.ok(depth>=0);
  }
  assert.equal(depth,0);
});
test('a single mobile padding override follows desktop styling and the choir is not shrinkable',()=>{
  const css=read('style.css');
  const rules=[...css.matchAll(/(?:^|[{}\s])\.hero\s*\{([^}]*)\}/gm)];
  assert.equal(rules.length,2);
  assert.match(rules[0][1],/padding:1\.4rem 0 1rem/);
  assert.match(rules[1][1],/padding:2\.25rem \.25rem 1\.5rem/);
  const start=css.lastIndexOf('@media (max-width:640px)',rules[1].index);
  assert.ok(start>rules[0].index);
  const scope=css.slice(start,rules[1].index);
  assert.equal((scope.match(/\{/g)||[]).length-(scope.match(/\}/g)||[]).length,1);
  assert.match(css,/\.songbook \.hero-photo\{flex:none;width:48%/);
});
