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

// 29 Dec 2026: the bar stays in place while the page scrolls, so it must stay low. In the studio it was 205px, most of a
// phone held sideways. The declarations that apply to `selector` at one window size, later rules winning (these rules rise in strength).
function at(css, selector, w, h) {
  const out = {}, take = (text) => { for (const m of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) if (m[1].trim() === selector) for (const d of m[2].split(';')) { const i = d.indexOf(':'); if (i > 0) out[d.slice(0, i).trim()] = d.slice(i + 1).trim(); } };
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const fits = (q) => q.split(',').some((part) => {
    const sizes = [...part.matchAll(/\((min|max)-(width|height):\s*(\d+)px\)/g)];
    assert.equal(sizes.length, (part.match(/width|height/g) || []).length, `a size this test cannot read: ${part}`);
    return sizes.length > 0 && sizes.every(([, k, side, n]) => { const have = side === 'width' ? w : h; return k === 'min' ? have >= +n : have <= +n; });
  });
  let rest = css;
  while (rest) {
    const m = rest.match(/@media([^{]+)\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/); if (!m) { take(rest); break; }
    take(rest.slice(0, m.index)); if (fits(m[1])) take(m[2]); rest = rest.slice(m.index + m[0].length);
  }
  return out;
}
const SIDEWAYS = [[480, 320], [568, 320], [640, 360], [640, 500], [667, 375], [844, 390], [900, 430]], UPRIGHT = [[320, 501], [320, 568], [390, 844], [640, 900]];

test('the top bar is one row on a phone held sideways and on tablets, two rows only on an upright phone', () => {
  const css = read('style.css'), bar = 'header.topbar:has(>.topbar-in)';
  for (const [w, h] of [...SIDEWAYS, [641, 900], [820, 1180]]) {
    assert.equal(at(css, bar, w, h)['flex-wrap'], 'nowrap', `${w}x${h}`); assert.equal(at(css, '.topbar-in', w, h)['flex-wrap'], undefined, `${w}x${h}`);
    const nav = at(css, '.shared-music-header-actions nav', w, h); assert.notEqual(nav.width, '100%'); assert.equal(nav['overflow-x'], 'auto'); assert.match(nav['mask-image'], /transparent/);
    assert.equal(nav['margin-right'], w <= 720 ? '87px' : undefined, 'the links leave room for Menu where it is lifted out of the row');
  }
  for (const [w, h] of UPRIGHT) { assert.equal(at(css, '.topbar-in', w, h)['flex-wrap'], 'wrap'); assert.equal(at(css, '.shared-music-header-actions nav', w, h).width, '100%'); assert.equal(at(css, '.shared-music-header-actions nav', w, h)['mask-image'], undefined); }
  const lifted = 'header.topbar:has(>.topbar-in)>:is(dimau-app-switcher,.dimau-share-disclosure)';
  for (const [w, h] of [...UPRIGHT, [568, 320], [720, 900]]) assert.equal(at(css, lifted, w, h).position, 'absolute', 'Menu is beside the music badge, not on a row of its own');
  assert.equal(at(css, lifted, 721, 900).position, undefined);
});

test('the studio has the same low bar, with every link and Menu in it', () => {
  const css = read('studio.css'), html = read('studio.html'), bar = html.match(/<header class="topbar">.*?<\/header>/s)[0];
  for (const [w, h] of [...SIDEWAYS, [641, 900], [820, 1180], [1024, 600], [1440, 900]]) {
    assert.equal(at(css, '.topbar', w, h)['flex-wrap'], undefined, `${w}x${h}`); assert.match(at(css, '.topbar', w, h).padding, /^\.5rem /);
    const nav = at(css, '.topbar nav', w, h); assert.equal(nav.flex, '0 1 auto'); assert.equal(nav['min-width'], '0'); assert.equal(nav['overflow-x'], 'auto'); assert.equal(!!nav['mask-image'], w <= 720);
  }
  for (const [w, h] of UPRIGHT) { assert.equal(at(css, '.topbar', w, h)['flex-wrap'], 'wrap'); assert.equal(at(css, '.topbar nav', w, h).flex, '1 0 100%'); }
  assert.deepEqual([...bar.matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]), ['index.html', 'films.html', 'practice.html', 'studio.html']);
  assert.ok(bar.includes('</nav>') && bar.indexOf('</nav>') < bar.indexOf('data-shared-music-slot') && bar.includes('<dimau-app-switcher>'));
  assert.equal(at(css, '.preview-column', 1440, 900).top, '77px', 'the preview stops below the bar, not under it');
});

test('on the narrowest phones the list of Menu is moved in from the left edge, and the app switcher stands clear of Menu', () => {
  const css = read('style.css'), list = 'header.topbar>.dimau-share-disclosure>div', side = 'header.topbar:has(>.dimau-share-disclosure)>dimau-app-switcher';
  assert.equal(at(css, list, 320, 568)['margin-inline-end'], '-24px'); assert.equal(at(css, list, 351, 700)['margin-inline-end'], undefined);
  for (const [w, h] of [[320, 568], [390, 844], [568, 320], [720, 900]]) assert.equal(at(css, side, w, h).right, 'calc(var(--g,1rem) + 139px)', `${w}x${h}`);
  assert.equal(at(css, side, 721, 900).right, undefined);
});
