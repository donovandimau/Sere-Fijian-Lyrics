// One bar of signal: an address outside this site is neither answered nor refused. The pages must still draw and start.
// Run: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync, readdirSync } from 'node:fs';
const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const pages = readdirSync(new URL('../', import.meta.url)).filter((f) => f.endsWith('.html'));
const outside = (tag) => /\s(?:src|href)\s*=\s*["']?(?:https?:)?\/\//i.test(tag);

test('no style file from outside holds a page back for more than 3 seconds', () => {
  assert.ok(pages.length >= 4);
  for (const page of pages) {
    const html = read(page).replace(/<!--[\s\S]*?-->/g, ''), sheets = (html.match(/<link\b[^>]*\brel\s*=\s*["']?stylesheet\b[^>]*>/gi) || []).filter(outside);
    if (!sheets.length) continue;
    assert.equal(sheets.length, 1, page);
    assert.match(sheets[0], /^<link id="webFonts" /, page);
    const wait = html.match(/<script id="fontWait">(.+?)<\/script>\n<link id="webFonts"/);
    assert.ok(wait, page + ': the wait stands just before the style file');
    for (const came of [true, false]) {
      const added = [], again = { media: '' }, link = { sheet: came ? {} : null, gone: false, remove() { this.gone = true; }, cloneNode: () => again };
      let ms;
      vm.runInNewContext(wait[1], { setTimeout: (f, t) => { ms = t; f(); }, document: { getElementById: (id) => id === 'webFonts' ? link : null, head: { appendChild: (n) => added.push([n, n.media]) } } });
      assert.equal(ms, 3000);
      assert.equal(link.gone, !came);
      assert.equal(added.length, came ? 0 : 1);
      if (came) continue;
      // Safari's engine draws nothing while any style file for the screen is on its way, a late one too. So it goes in as one for print, and counts once it is here.
      assert.equal(added[0][0], again);
      assert.equal(added[0][1], 'print', page + ': the style file put back must not hold the page');
      again.onload();
      assert.equal(again.media, 'all', page + ': the letters are used once they have come');
    }
  }
});

test('no script from outside stands in the way of our own', () => {
  for (const page of pages) {
    const tags = read(page).replace(/<!--[\s\S]*?-->/g, '').match(/<script\b[^>]*>/gi) || [];
    const ours = tags.findLastIndex((tag) => !outside(tag) && (/\sdefer\b/.test(tag) || /\stype\s*=\s*["']?module\b/i.test(tag)));
    tags.forEach((tag, i) => {
      if (!outside(tag) || /\sasync\b/.test(tag)) return;
      assert.match(tag, /\sdefer\b/, page + ': ' + tag);
      assert.ok(i > ours, page + ': use async, or put it after our own scripts: ' + tag);
    });
  }
});

test('the drawn guide starts without waiting for scripts from outside', () => {
  assert.match(read('index.html'), /<script src="sere-pictures-20261113\.js" defer><\/script>/);
});

test("the room kept for Volau's guide goes when nothing arrives any more, and stays on a line that is only slow", () => {
  const code = read('sere-still.js');
  const run = ({ state = 'interactive', guide = false, last = 0, quietAt = 0 }) => {
    let now = 0; const jobs = [], classes = [];
    vm.runInNewContext(code, {
      setTimeout: (f, ms) => jobs.push([now + ms, f]), addEventListener() {},
      performance: { now: () => now, getEntriesByType: () => [{ responseEnd: Math.min(now, quietAt || last) }] },
      document: { readyState: state, documentElement: { classList: { add: (c) => classes.push([c, now]) } }, getElementById: () => ({ firstChild: {} }), querySelector: () => guide ? {} : null },
    });
    for (let i = 0; i < 100 && jobs.length; i++) { jobs.sort((a, b) => a[0] - b[0]); const [at, f] = jobs.shift(); now = at; f(); }
    return classes;
  };
  assert.deepEqual(run({ last: 500 }), [['sere-no-guide', 8000]]);
  assert.deepEqual(run({ quietAt: 9000 }), [['sere-no-guide', 13000]]);
  assert.deepEqual(run({ guide: true }), []);
});
