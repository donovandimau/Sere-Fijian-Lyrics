// Support box: a voluntary Stripe Payment Link, nothing unlocked (13 Dec 2026).
// Hidden until the owner switches it on ("set it up but keep it all hidden, for now").
// Owner rule "All apps free until 7 Nov 2027": this is a pay-what-you-like link, not a product.
// The behavioural checks run the real dimau-support.js in node:vm (tests/support-harness.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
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
  assert.equal(r.rendered,true);assert.equal(r.href,LINK);assert.equal(r.network,false);assert.equal(r.unsafeHtml,false);
});

test('the real script draws nothing for links that are not a bare Stripe Payment Link',()=>{
  for(const bad of ['https://evil.example/x','javascript:alert(1)','https://buy.stripe.com.evil.io/abcdef',LINK+'?x=1',''])
    assert.equal(runSupport(SRC,{link:bad,show:'on'}).rendered,false,bad);
});

test('the wording says it is optional and not a charity donation',()=>{
  assert.match(SRC,/not a charity donation/);assert.match(SRC,/nothing locked away/);
});
