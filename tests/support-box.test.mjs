// Support box: a voluntary Stripe Payment Link, nothing unlocked (13 Dec 2026).
// Owner rule "All apps free until 7 Nov 2027": this is a pay-what-you-like link, not a product.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const LINK='https://buy.stripe.com/cNi14nb6e3Lb2Ki5H87kc08';

test('the home page mounts the box once, inside main and before the footer, with the Sere link',()=>{
  const html=read('index.html');
  assert.equal((html.match(/<div id="dimauSupport"><\/div>/g)||[]).length,1);
  const at=html.indexOf('<div id="dimauSupport"></div>');
  assert.ok(at<html.indexOf('</main>')&&at<html.indexOf('<footer>'));
  assert.ok(html.includes('<script src="/dimau-support.js?v=20261213" data-link="'+LINK+'" data-name="Sere" defer></script>'));
});

test('script accepts only Stripe Payment Links, makes no network call, unlocks nothing',()=>{
  const js=read('dimau-support.js');
  assert.match(js,/\^https:\\\/\\\/buy\\\.stripe\\\.com\\\//);
  assert.doesNotMatch(js,/fetch\(|XMLHttpRequest|sendBeacon|innerHTML/);
  assert.match(js,/not a charity donation/);
  assert.match(js,/nothing locked away/);
});

test('it is not wired to the paid-products widget',()=>{
  assert.doesNotMatch(read('index.html'),/dimau-pay\.js|data-product=/);
});

/* Owner, 13 Dec 2026: "set it up but keep it all hidden, for now". */
test('it is hidden: the tag has no data-show="on" and the script draws nothing without it',()=>{
  const tag=read('index.html').match(/<script src="\/dimau-support\.js[^>]*>/)[0];
  assert.doesNotMatch(tag,/data-show="on"/);
  assert.match(read('dimau-support.js'),/if \(tag\.getAttribute\('data-show'\) !== 'on'\) return;/);
});
