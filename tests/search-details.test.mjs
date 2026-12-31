// What search engines are told: the page block in index.html, each page's own address and the sitemap.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (name) => readFileSync(new URL(name, root), 'utf8');
const SITE = 'https://sere.dimau-fintech.com/';
const pages = readdirSync(root).filter((name) => name.endsWith('.html'));
const all = (text, pattern) => [...text.matchAll(pattern)].map((m) => m[1]);
const meta = (text, key) => all(text, new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`, 'g'));

test('the front page has one block for search engines, and it says what the page head says', () => {
  const html = read('index.html');
  const blocks = all(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g);
  assert.equal(blocks.length, 1);
  assert.ok(html.indexOf('application/ld+json') < html.indexOf('</head>'));
  const parts = JSON.parse(blocks[0])['@graph'];
  const site = parts.find((p) => p['@type'] === 'WebSite');
  const owner = parts.find((p) => p['@type'] === 'Organization');
  assert.equal(site.url, SITE);
  assert.deepEqual([site.name], meta(html, 'og:site_name'));
  assert.deepEqual([site.description], meta(html, 'description'));
  assert.deepEqual([site.image], meta(html, 'og:image'));
  assert.equal(site.publisher['@id'], owner['@id']);
  // The company is the one the foot of the page names, not a trading name.
  assert.deepEqual([owner.name, owner.legalName, owner.url], ['Dimau Group', 'Dimau Group Pte Limited', 'https://dimaugroup.com/']);
});

test('each page gives the address that opens, not one that forwards, and the sitemap lists the same', () => {
  const addresses = pages.map((name) => {
    const want = SITE + (name === 'index.html' ? '' : name.replace(/\.html$/, ''));
    const html = read(name);
    assert.deepEqual(all(html, /<link rel="canonical" href="([^"]*)"/g), [want], name);
    assert.deepEqual(meta(html, 'og:url'), [want], name);
    return want;
  });
  assert.deepEqual(all(read('sitemap.xml'), /<loc>([^<]*)<\/loc>/g).sort(), addresses.sort());
});
