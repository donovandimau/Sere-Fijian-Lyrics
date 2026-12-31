// 24 Dec 2026: nothing moves while the home page loads (sere-still.css, sere-still.js).
// These checks keep the held sizes in step with the things they stand in for: the shared deck script's own
// sum, the gutters and zoom in sere-front.css, the dots, the songbook rules and the heights measured in Chrome.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const html = read('index.html'), still = read('sere-still.css'), front = read('sere-front.css'), style = read('style.css'),
  deck = read('dimau-deck.js'), app = read('app.js'), js = read('sere-still.js');
const head = html.slice(0, html.indexOf('</head>')), body = html.slice(html.indexOf('<body'));
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

// The custom properties on .discover at one window size: the first block, then each @media block that applies, in file order.
function held(vw, vh = 900) {
  const vars = {};
  const take = text => { for (const m of text.matchAll(/(--s[a-z]+):([^;}]+)/g)) vars[m[1]] = m[2].trim(); };
  take(still.match(/\nbody\.sere-home \.discover\{([^}]+)\}/)[1]);
  for (const m of still.matchAll(/@media \((min|max)-width:(\d+)px\)(?: and \(min-height:(\d+)px\))?\{body\.sere-home \.discover\{([^}]+)\}\}/g))
    if ((m[1] === 'min' ? vw >= +m[2] : vw <= +m[2]) && vh >= +(m[3] || 0)) take(m[4]);
  return vars;
}
// The deck's height as sere-still.css works it out, in real pixels on screen.
function cssDeckHeight(vw, vh) {
  const v = held(vw, vh), px = name => parseFloat(v[name]), z = +v['--sz'];
  const above = clamp(px('--sh') + clamp(vw * 0.016, 14, 30) * z, 64, 280);
  const tall = (vh - above - 80) * 4 / 3;
  const gutter = clamp(vw * 0.04, 16, 72);
  const w = Math.min(Math.max(px('--smin'), tall), vw * parseFloat(v['--svw']) / 100, (vw - 2 * gutter) * +v['--scol']) / z;
  return (w * 0.75 + 16) * z;
}
// The deck's height as the shared script works it out: its own sizeDeck, run here on a stand-in page.
function scriptDeckHeight(vw, vh) {
  const source = deck.match(/let above = 0, aboveFor = -1;\s*function sizeDeck\(\) \{[\s\S]*?\r?\n    \}\r?\n/);
  assert.ok(source, 'dimau-deck.js still has sizeDeck');
  const v = held(vw, vh), z = +v['--sz'], gutter = clamp(vw * 0.04, 16, 72), set = {};
  const root = {currentCSSZoom: z, clientWidth: (vw - 2 * gutter) / z, parentElement: null, getClientRects: () => [1],
    getBoundingClientRect: () => ({top: parseFloat(v['--sh']) + clamp(vw * 0.016, 14, 30) * z}), style: {setProperty: (k, val) => { set[k] = val; }}};
  const doc = {documentElement: {clientHeight: vh, clientWidth: vw}, compatMode: 'CSS1Compat'};
  new Function('root', 'phoneMq', 'document', 'window', 'innerWidth', 'innerHeight', 'clamp', source[0] + ';sizeDeck();')(
    root, {matches: vw <= 640}, doc, {scrollY: 0}, vw, vh, clamp);
  return parseFloat(set.height) * z;
}

test('the hold-still files load in the head, after the home page styles', () => {
  const at = name => head.indexOf(name);
  assert.ok(at('href="sere-still.css?v=') > at('href="sere-front.css?v='), 'sere-still.css comes after sere-front.css');
  assert.ok(at('href="sere-front.css?v=') > at('href="style.css?v='));
  assert.match(head, /<script defer src="\/sere-still\.js\?v=\d+"><\/script>/);
  assert.doesNotMatch(body, /<link[^>]+rel="stylesheet"/);
  // Nothing held may be !important: the deck script's own inline sizes, and the let-go animation, must win.
  assert.doesNotMatch(still.replace(/\/\*[\s\S]*?\*\//g, ''), /!important/);
});

test('the empty deck takes the height the deck script will give it', () => {
  assert.match(body, /<div class="discover" aria-label="Discover Sere" role="group"><div class="dd" data-dd-key="home" id="sereDeck"><\/div><\/div>/);
  assert.match(still, /body\.sere-home \.discover \.dd:empty\{height:calc\(var\(--sw\) \* \.75 \+ 16px\);margin-bottom:var\(--sdots\);animation:sere-let-go 0s linear 20s forwards\}/);
  // The sum itself, as written in the stylesheet (cssDeckHeight above is the same sum in JavaScript).
  assert.ok(still.includes('--sabove:clamp(64px,calc(var(--sh) + clamp(14px,1.6vw,30px) * var(--sz)),280px);'));
  assert.ok(still.includes('--stall:calc((var(--svh) - var(--sabove) - 80px) * 4 / 3);'));
  assert.ok(still.includes('--sw:calc(min(max(var(--smin),var(--stall)),var(--svw),(100vw - 2 * clamp(16px,4vw,72px)) * var(--scol)) / var(--sz))'));
  // What that sum leans on in sere-front.css: the gutter, the block's top margin and the zoom on very wide screens.
  assert.ok(front.includes('body.sere-home{--g:clamp(16px,4vw,72px)}'));
  assert.ok(front.includes('body.sere-home .discover{margin:clamp(14px,1.6vw,30px) 0 0}'));
  assert.ok(front.includes('@media (min-width:1800px){body.sere-home main>*,body.sere-home .topbar-in>*{zoom:1.2}}'));
  assert.ok(front.includes('@media (min-width:2300px){body.sere-home main>*,body.sere-home .topbar-in>*{zoom:1.45}}'));
  assert.equal(held(1800)['--sz'], '1.2');
  assert.equal(held(2300)['--sz'], '1.45');
  // Against the deck script's own rule, at every kind of window.
  for (const vh of [360, 500, 640, 740, 844, 900, 1080, 1440, 1920])
    for (const vw of [300, 320, 360, 390, 430, 480, 600, 640, 641, 768, 899, 900, 901, 1024, 1280, 1440, 1680, 1799, 1800, 1920, 2299, 2300, 2560, 3840]) {
      const css = cssDeckHeight(vw, vh), script = scriptDeckHeight(vw, vh);
      assert.ok(Math.abs(css - script) <= 1, `${vw}x${vh}: stylesheet ${css.toFixed(1)}, deck script ${script}`);
    }
});

test('the held deck height and header height match what Chrome showed on the built page', () => {
  // [window width, window height, header height, deck height], measured 24 Dec 2026; up to 900px wide measured
  // again on 29 Dec 2026, when the header became one row there and two rows only on an upright phone.
  const seen = [[320, 640, 109, 210], [360, 740, 109, 237], [375, 667, 109, 248], [390, 844, 109, 258], [412, 915, 109, 272],
    [430, 932, 109, 283], [480, 900, 109, 314], [540, 900, 109, 351], [600, 900, 109, 389], [480, 320, 61, 196], [568, 320, 61, 196],
    [640, 360, 61, 221], [640, 500, 61, 361], [640, 501, 109, 314], [667, 375, 61, 256], [844, 390, 61, 256],
    [641, 900, 61, 401], [768, 1024, 61, 477], [820, 1180, 61, 508], [899, 900, 61, 555], [900, 900, 61, 435], [901, 700, 61, 435],
    [1024, 768, 61, 492], [1080, 1920, 61, 518], [1280, 720, 61, 575], [1280, 500, 61, 355], [1366, 768, 61, 621], [1440, 900, 61, 686],
    [1536, 864, 61, 714], [1680, 1050, 61, 797], [1799, 1000, 61, 846], [1800, 1000, 69.8, 835.2], [1920, 1080, 69.8, 912],
    [1920, 600, 69.8, 433.2], [2299, 1300, 69.8, 1088.4], [2300, 1300, 80.8, 1093.3], [2560, 1440, 80.8, 1213.6]];
  for (const [vw, vh, header, height] of seen) {
    assert.equal(parseFloat(held(vw, vh)['--sh']), header, `header at ${vw}x${vh}`);
    assert.ok(Math.abs(cssDeckHeight(vw, vh) - height) <= 1, `${vw}x${vh}: held ${cssDeckHeight(vw, vh).toFixed(1)}, seen ${height}`);
  }
});

test('the header starts at its final size', () => {
  assert.ok(still.includes('body.sere-home .topbar [data-shared-music-slot]{min-height:44px;height:44px}'));
  assert.ok(still.includes('body.sere-home .topbar>dimau-app-switcher:not(:defined){display:block;flex:none;width:44px;height:44px}'));
  assert.match(html, /<span data-shared-music-slot><\/span><\/div><\/div><dimau-app-switcher><\/dimau-app-switcher><\/header>/);
});

test('room is held for the dots and the guide until they are there', () => {
  // The dots: 8px high (dimau-deck.js) with 10px above them (index.html).
  assert.match(deck, /width: '8px', height: '8px'/);
  assert.ok(html.includes('.discover .dd-dots{margin-top:10px}'));
  assert.equal(held(1440)['--sdots'], '18px');
  // Their room is the empty deck's bottom margin, so the guide's room below starts where the guide will.
  assert.doesNotMatch(still, /dd:empty\)::after/);
  assert.ok(still.includes('html:not(.sere-no-guide) body.sere-home .discover:not(:has([data-dimau-topic-panel]))::after{content:"";display:block;height:var(--sguide);margin-bottom:14px;animation:sere-let-go 0s linear 20s forwards}'));
  // The guide's height at each width where its words wrap differently (measured on the live page, 24 Dec 2026).
  const guide = vw => parseFloat(held(vw)['--sguide']);
  assert.deepEqual([300, 307, 308, 323, 324, 395, 396, 440, 441, 589, 590, 1440, 1799, 1800, 2299, 2300].map(guide),
    [631, 631, 609.4, 609.4, 557.4, 557.4, 526.8, 526.8, 528.1, 528.1, 476.1, 476.1, 476.1, 475.5, 475.5, 475.1]);
});

test('the room is let go if the deck or the guide cannot come', () => {
  assert.ok(still.includes('@keyframes sere-let-go{to{height:0;margin-bottom:0}}'));
  assert.ok(still.includes('html.sere-no-deck body.sere-home .discover{--sdots:0px}'));
  assert.ok(still.includes('html.sere-no-deck body.sere-home .discover .dd:empty{height:0;animation:none}'));
  assert.match(js, /if \(deck && !deck\.firstChild\) root\.classList\.add\('sere-no-deck'\)/);
  assert.match(js, /if \(!document\.querySelector\('\.discover \[data-dimau-topic-panel\]'\)\) root\.classList\.add\('sere-no-guide'\)/);
  assert.match(js, /addEventListener\('load', later\)/);
  // With scripts switched off the deck's block is left out from the start.
  assert.ok(head.includes('<noscript><style>body.sere-home .discover{display:none}</style></noscript>'));
});

test('the songbook is laid out as it will be before app.js runs', () => {
  // The photo is only put away once app.js has decided (a search or a filter), never before it has run.
  assert.equal(style.match(/\.hero:has\(\.record\[hidden\]\[data-ready\]\)/g).length, 4);
  assert.doesNotMatch(style, /\.hero:has\(\.record\[hidden\]\)/);
  assert.match(body, /<button class="record" id="featured-song" type="button" hidden><\/button>/);
  assert.match(app, /record\.append\(title,artist\);\r?\n\}\r?\n[^\n]*\r?\nif\(record\)record\.dataset\.ready="1";/);
  // From 900px the search sits beside the photo from the first paint (sere-front.css puts it back under while searching).
  assert.ok(front.includes('body.sere-home .hero:has(.record[hidden]){display:block}'));
  assert.ok(still.includes('@media (min-width:900px){body.sere-home .hero:has(.record[hidden]:not([data-ready])){display:grid}}'));
  // Room for the featured song's two lines, from the title size in style.css.
  assert.ok(style.includes('.hero-words .record strong{font-size:clamp(1.7rem,3.4vw,2.7rem)!important}'));
  assert.ok(still.includes('body.sere-home .hero-words:has(.record[hidden]:not([data-ready]))::after{content:"";display:block;height:calc(1.1 * clamp(1.7rem,3.4vw,2.7rem) + 2.16rem)}'));
});
