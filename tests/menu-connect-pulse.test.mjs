import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');

/* Owner ask, 6 Dec 2026: no floating Connect launcher or Pulse pill; both sit in the header nav. */
test('pages that load Connect hide the round launcher and have a Connect item in the header nav',()=>{
  for(const f of ['index.html','practice.html','films.html']){
    const html=read(f),tags=html.match(/<script[^>]*dimau-connect\.js[^>]*>/g)||[];
    assert.ok(tags.length>0,f);
    for(const t of tags)assert.match(t,/data-trigger-only="true"/,f);
    const nav=html.slice(html.indexOf('<nav aria-label="Main">'),html.indexOf('</nav>'));
    assert.match(nav,/<button type="button" class="nav-item" data-dimau-connect>Connect<\/button>/,f);
  }
});
test('every page that loads Pulse uses menu mode and has a Pulse alerts item',()=>{
  for(const f of ['index.html','practice.html','studio.html','films.html']){
    const html=read(f),tags=html.match(/<script[^>]*pulse\.dimau-fintech\.com\/embed\.js[^>]*>/g)||[];
    for(const t of tags)assert.match(t,/data-menu="true"/,f);
    if(tags.length)assert.match(html,/<button type="button" class="nav-item" data-dimau-pulse>Pulse alerts<\/button>/,f);
  }
  assert.match(read('style.css'),/\[data-dimau-pulse\]\[data-alerts\]::after\{content:attr\(data-alerts\)/);
});
/* Owner standard, 8 Dec 2026: every page draws the shared Dimau Group footer (dimau-consistency.js) and has no home-made one.
   That script would add a floating Pulse pill to a page without Pulse, so those pages opt out with data-no-pulse. */
test('every page loads the shared footer script, without a home-made Dimau mark or a floating Pulse pill',()=>{
  for(const f of ['index.html','practice.html','studio.html','films.html']){
    const html=read(f),tag=(html.match(/<script[^>]*volau\.dimau-fintech\.com\/dimau-consistency\.js[^>]*>/g)||[]);
    assert.equal(tag.length,1,f);
    assert.doesNotMatch(html,/data-dimau-endorsement|dimau-owner-logo/,f);
    if(!/pulse\.dimau-fintech\.com\/embed\.js/.test(html))assert.match(tag[0],/data-no-pulse/,f);
  }
});
