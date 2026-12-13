// Support box: a voluntary Stripe Payment Link, nothing unlocked (13 Dec 2026).
// Hidden until the owner switches it on ("set it up but keep it all hidden, for now").
// Owner rule "All apps free until 7 Nov 2027": this is a pay-what-you-like link, not a product.
// The behavioural checks run the real dimau-support.js in node:vm (tests/support-harness.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {runSupport} from './support-harness.mjs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8').replace(/\r\n/g,'\n');
const LINK='https://buy.stripe.com/cNi14nb6e3Lb2Ki5H87kc08';
const SRC=read('dimau-support.js');

test('the home page mounts the box once, inside main and before the footer, with the Sere link and no data-show',()=>{
  const html=read('index.html');
  assert.equal((html.match(/<div id="dimauSupport"><\/div>/g)||[]).length,1);
  const at=html.indexOf('<div id="dimauSupport"></div>');
  assert.ok(at<html.indexOf('</main>')&&at<html.indexOf('<footer>'));
  const tags=html.match(/<script[^>]*dimau-support\.js[^>]*>/g)||[];
  assert.equal(tags.length,1);
  assert.equal(tags[0],'<script src="/dimau-support.js?v=20261213" data-link="'+LINK+'" data-name="Sere" defer>');
  for(const f of ['index.html','practice.html','studio.html'])assert.doesNotMatch(read(f),/data-show="on"/,f);
});

test('the real script stays hidden without data-show="on"',()=>{
  const r=runSupport(SRC,{link:LINK,name:'Sere'});
  assert.equal(r.rendered,false);assert.equal(r.network,false);assert.equal(r.unsafeHtml,false);
});

test('switched on, the real script draws the exact link and makes no network call',()=>{
  const r=runSupport(SRC,{link:LINK,show:'on',name:'Sere'});
  assert.equal(r.rendered,true);assert.equal(r.href,LINK);
  assert.deepEqual(r.hrefs,[LINK]);assert.match(r.text,/not a charity donation/);assert.match(r.text,/nothing locked away/);assert.equal(r.network,false);assert.equal(r.unsafeHtml,false);
});

test('the real script draws nothing for links that are not a bare Stripe Payment Link',()=>{
  for(const bad of ['https://evil.example/x','javascript:alert(1)','https://buy.stripe.com.evil.io/abcdef',LINK+'?x=1',''])
    assert.equal(runSupport(SRC,{link:bad,show:'on'}).rendered,false,bad);
});


// Standard check: no page or component anywhere in the repo switches the box on.
test('no page switches it on (recursive scan of .html/.htm/.tsx/.jsx/.astro/.njk)', () => {
  const root = fileURLToPath(new URL('..', import.meta.url)), skip = new Set(['node_modules', '.git', 'dist', 'build', '.next']), hits = [];
  const walk = (dir) => { for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!skip.has(e.name)) walk(join(dir, e.name)); }
    else if (/\.(html?|tsx|jsx|astro|njk)$/i.test(e.name) && /data-show\s*=\s*["']?on\b/i.test(readFileSync(join(dir, e.name), 'utf8'))) hits.push(relative(root, join(dir, e.name)));
  } };
  walk(root);
  assert.deepEqual(hits, []);
});

test('static check: the script has no network or HTML-writing calls (alongside the harness)', () => {
  assert.doesNotMatch(read('dimau-support.js'), /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|innerHTML|insertAdjacentHTML|document\.write/);
});

test('?support=1: thank-you only when switched on; nothing drawn while hidden', () => {
  const on = runSupport(read('dimau-support.js'), { link: LINK, show: 'on', name: 'Sere', search: '?support=1' });
  assert.equal(on.thanks, true);
  assert.equal(on.network, false);
  assert.equal(on.unsafeHtml, false);
  assert.equal(runSupport(read('dimau-support.js'), { link: LINK, show: 'on', name: 'Sere' }).thanks, false);
  assert.equal(runSupport(read('dimau-support.js'), { link: LINK, name: 'Sere', search: '?support=1' }).rendered, false);
});
