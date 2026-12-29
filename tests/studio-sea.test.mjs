// The studio page with a moving sea: what each press, song and project really does. The page's own studio.js runs here on a
// small stand-in for the page. Run: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as core from '../lyrics-core.js';
import { openSea } from '../sea-scene.js';
const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const settle = () => new Promise(done => setTimeout(done, 5));

const source = read('studio.js').replace(/^import \{([^}]+)\} from '\.\/lyrics-core\.js';$/m, 'const {$1} = core;').replace(/^import .*$/gm, '').replace(/\bimport\(/g, 'bring(');
function studio() {
  const made = {}, at = { asked: [], shown: 0, heard: [], drawn: [], fail: false, page: null, export: null, answer: (file) => ({ level: [file.name.length / 100], hits: [] }) };
  const element = (o = {}) => {
    const on = {};
    return Object.assign({
      value: '', textContent: '', hidden: false, disabled: false, checked: false, style: {}, dataset: {}, childNodes: [], options: [],
      classList: { add() {}, remove() {}, toggle() {} }, append() {}, setAttribute() {}, replaceChildren() {}, click() {}, load() {}, pause() {},
      cloneNode: () => ({ childNodes: [] }), querySelector: () => null, querySelectorAll: () => [], add(x) { this.options.push(x); },
      addEventListener: (n, f) => (on[n] ||= []).push(f), fire: (n, e = {}) => Promise.all((on[n] || []).map(f => f(e))),
    }, o);
  };
  const $ = (id) => made[id] ||= element();
  Object.assign($('track'), { duration: NaN, readyState: 0, paused: true, error: null }); $('theme').value = 'lagoon'; $('aspect').value = 'landscape';
  const radios = ['', 'sea-by-day', 'sea-by-night'].map(value => element({ value, checked: !value })), video = element({ value: 'video', checked: true });
  const document = {
    getElementById: $, createElement: () => element(), createDocumentFragment: () => element(), addEventListener() {},
    querySelector: (q) => /name="scene"\]:checked/.test(q) ? radios.find(r => r.checked) : /name="output"/.test(q) ? video : element(),
    querySelectorAll: (q) => q === 'input[name="scene"]' ? radios : [],
  };
  class LyricRenderer { configure(o) { at.settings = { ...at.settings, ...o }; } render() {} destroy() {} export() { return new Promise((done, failed) => { at.export = { done, failed }; }); } }
  const files = {
    openSea: async (page) => { at.page = page; return { show: () => at.shown++, draw: (...a) => { at.drawn.push(a.slice(1)); return true; } }; },
    listen: async (file) => { at.heard.push(file.name); return at.answer(file); },
    words: (id, o) => `${id} ${o.track ? o.busy ? 'listening' : o.sound?.why || 'follows' : 'no song'}`,
  };
  const bring = async (path) => { at.asked.push(path); if (at.fail) throw new Error('no signal'); return files; };
  const address = { createObjectURL: () => 'blob:x', revokeObjectURL() {} };
  new Function('core', 'LyricRenderer', 'createTranscriber', 'bring', 'document', 'window', 'location', 'URL', 'Option', 'navigator', source)(
    core, LyricRenderer, () => ({ cancel() {}, dispose() {} }), bring, document, { SONGS: [], CATALOGUE: [], addEventListener() {} }, { search: '' }, address, function (text, value) { this.value = value; }, {});
  const choose = async (id) => { radios.forEach(r => { r.checked = r.value === id; }); await $('scene-choice').fire('change'); await settle(); };
  const arrive = async (secs = 20) => { Object.assign($('track'), { duration: secs, readyState: 1 }); await $('track').fire('loadedmetadata'); await settle(); };
  $('queue').querySelector = () => null;
  return {
    $, at, choose, arrive, chosen: () => radios.find(r => r.checked).value, press: async (id) => { await $('scene-choice').fire('click', { target: { value: id } }); await settle(); },
    add: async (...names) => { $('track').readyState = 0; await $('music-file').fire('change', { target: { files: names.map(name => ({ name, type: 'audio/wav', size: 9 })) } }); },
    go: async (i) => { $('track').readyState = 0; $('track').duration = NaN; await $('queue').fire('change', { target: { value: String(i) } }); },
    words: async () => { $('lyrics').value = 'Isa lei\nNa noqu rarawa'; await $('apply-lyrics').fire('click'); },
    line: () => $('scene-status').textContent, open: (o) => $('project-file').fire('change', { target: { files: [{ size: 9, text: async () => JSON.stringify({ format: 'sere-project', version: 1, cues: [{ start: 0, end: 4, text: 'Isa' }], ...o }) }] } }),
  };
}

test('nothing is fetched until a sea is chosen; then it is drawn with the sound of this song', async () => {
  const p = studio(); await p.add('one.wav'); await p.arrive(); await p.words();
  assert.deepEqual(p.at.asked, []); assert.equal(p.at.settings.backdrop, null); assert.equal(p.line(), ''); assert.equal(p.$('export-video').disabled, false);
  await p.choose('sea-by-day'); assert.equal(p.at.asked.length, 1); assert.equal(p.at.shown > 0, true, 'it moves at once'); assert.deepEqual(p.at.heard, ['one.wav']);
  assert.equal(p.at.settings.backdrop({}, 3, 1280, 720, 20), true); assert.deepEqual(p.at.drawn.at(-1), ['sea-by-day', 3, 1280, 720, 20, { level: [.07], hits: [] }]);
  const shown = p.at.shown; await p.choose('sea-by-night'); assert.equal(p.at.shown, shown + 1); assert.equal(p.at.asked.length, 1); assert.equal(p.at.heard.length, 1, 'listened to once');
  await p.choose(''); assert.equal(p.at.settings.backdrop, null); assert.equal(p.line(), '');
});

test('the video waits until the song has been listened to, and never longer, also when that fails', async () => {
  const p = studio(); let answer; p.at.answer = () => new Promise((done, failed) => { answer = { done, failed }; });
  await p.add('one.wav'); await p.arrive(); await p.words(); await p.choose('sea-by-day');
  assert.equal(p.$('export-video').disabled, true); assert.match(p.$('export-status').textContent, /Listening to your song/); assert.match(p.line(), /listening/);
  answer.failed(new Error('broken')); await settle(); assert.equal(p.$('export-video').disabled, false); assert.match(p.line(), /unread/);
});

test('a song added after the sea is listened to as soon as its length is known; each song keeps its own sea and sound', async () => {
  const p = studio(); await p.choose('sea-by-day'); assert.match(p.line(), /no song/);
  await p.add('one.wav', 'second.wav'); await p.arrive(); assert.deepEqual(p.at.heard, ['one.wav']); assert.match(p.line(), /follows/);
  await p.go(1); await p.arrive(); assert.deepEqual(p.at.heard, ['one.wav', 'second.wav']); await p.choose('');
  await p.go(0); assert.equal(p.chosen(), 'sea-by-day'); await p.arrive(); p.at.settings.backdrop({}, 0, 1, 1, 1); assert.deepEqual(p.at.drawn.at(-1)[5].level, [.07]); assert.equal(p.at.heard.length, 2);
  await p.go(1); assert.equal(p.chosen(), '');
});

test('a sea that does not come is said, never holds the video back, and the next press asks at another address', async () => {
  const p = studio(); await p.add('one.wav'); await p.arrive(); await p.words(); p.at.fail = true;
  await p.choose('sea-by-day'); assert.match(p.line(), /could not be fetched, so the plain colour stays/); assert.equal(p.$('export-video').disabled, false);
  p.at.settings.backdrop && assert.equal(p.at.settings.backdrop({}, 0, 1, 1, 1), false);
  p.at.fail = false; await p.press('sea-by-day'); assert.match(p.line(), /follows/); assert.equal(new Set(p.at.asked).size, 2);
  await p.press('sea-by-day'); assert.equal(p.at.asked.length, 2, 'once it is here it is not asked for again');
});

test('while a video is made the choice is locked and the sea is told; a new choice takes the old video away', async () => {
  const p = studio(); await p.add('one.wav'); await p.arrive(); await p.words(); await p.choose('sea-by-day');
  assert.equal(p.at.page.exporting(), false); assert.equal(p.at.page.playing(), false); p.$('track').paused = false; assert.equal(p.at.page.playing(), true); p.$('track').paused = true;
  const making = p.$('export-video').fire('click'); assert.equal(p.at.page.exporting(), true); assert.equal(p.$('scene-choice').disabled, true);
  p.at.export.done({ blob: { size: 9 }, extension: 'webm' }); await making; assert.equal(p.$('scene-choice').disabled, false); assert.equal(p.$('download-video').hidden, false);
  await p.choose('sea-by-night'); assert.equal(p.$('download-video').hidden, true);
});

test('a project opens with its sea; an older or an odd one with the plain colour', async () => {
  const p = studio(); await p.open({ scene: 'sea-by-night' }); await settle(); assert.equal(p.chosen(), 'sea-by-night'); assert.equal(p.at.asked.length, 1);
  for (const odd of [{}, { scene: '<img>' }, { scene: { a: 1 } }]) { await p.open({ scene: 'sea-by-day' }); await p.open(odd); assert.equal(p.chosen(), ''); }
});

test('the sea knows when a video is being made, so it never turns plainer halfway through one', async () => {
  let making = false; await openSea({ playing: () => false, exporting: () => making, scene: () => 'sea-by-day', redraw() {} });
  assert.equal(globalThis.dmsVideoSong(), null); assert.equal(globalThis.dmsPlaying(), false); making = true; assert.ok(globalThis.dmsVideoSong()); assert.equal(globalThis.dmsPlaying(), true);
});

/* ---------- moving-sea.js with a graphics chip that takes as long as it is told (as in Music Studio's tests) ---------- */
function chip({ slow = 1, calm = false } = {}) {
  const at = { now: 1000, playing: false, video: null, sizes: [], frames: [], draws: 0 }, heard = {};
  const gl = new Proxy({ uniform2f: (_, w, h) => at.sizes.push([w, h]), readPixels: () => { at.now += slow; }, getShaderPrecisionFormat: () => ({ precision: 23 }), getProgramParameter: () => true, isContextLost: () => false }, { get: (o, k) => k in o ? o[k] : /^[A-Z_]+$/.test(String(k)) ? k : () => ({}) });
  const root = { matchMedia: (q) => ({ matches: calm && /reduced-motion/.test(q) }), requestAnimationFrame: (f) => at.frames.push(f), dmsPlaying: () => at.playing, dmsVideoSong: () => at.video, dmsOwnPicture: () => false, dmsDraw: () => at.draws++ };
  new Function('globalThis', 'document', 'performance', 'getSong', read('moving-sea.js'))(root, { createElement: () => ({ getContext: () => gl, addEventListener: (n, f) => { heard[n] = f; } }), getElementById: () => null }, { now: () => at.now }, () => ({ vPic: 'sea-by-day' }));
  const S = root.MovingSea, cx = new Proxy({}, { get: (o, k) => k in o ? o[k] : () => ({ addColorStop() {} }), set: (o, k, v) => { o[k] = v; return true; } });
  return { S, at, heard, late: (ms, n) => { for (let i = 0; i < n; i++) { at.now += ms; S.draw(cx, 'sea-by-day', 1, 'gentle', 1280, 720); } }, step: (ms) => { at.now += ms; at.frames.splice(0).forEach(f => f()); } };
}

test('a slow chip is not used; late frames make the picture smaller, then plainer, but never plainer in a video', async () => {
  const slow = chip({ slow: 60 }); await slow.S.load(); assert.equal(slow.S.state(), 'plain');
  const p = chip(); await p.S.load(); assert.equal(p.S.state(), 'chip'); p.at.playing = true;
  p.late(17, 60); assert.deepEqual(p.at.sizes.at(-1), [1280, 720]); p.late(60, 16); assert.deepEqual(p.at.sizes.at(-1), [960, 540]);
  p.at.video = {}; p.late(200, 80); assert.equal(p.S.state(), 'chip'); p.at.video = null; p.late(200, 20); assert.equal(p.S.state(), 'plain');
});

test('a chip taken away leaves the plainer sea until it is back', async () => {
  const p = chip(); await p.S.load(); p.heard.webglcontextlost({ preventDefault() {} }); assert.equal(p.S.state(), 'plain'); p.heard.webglcontextrestored(); assert.equal(p.S.state(), 'chip');
});

test('the first look lasts nine seconds, one at a time, and not for someone who asked for less movement', async () => {
  const p = chip(); await p.S.load(); p.S.show(); p.at.now += 10; p.S.show(); p.step(2000); assert.equal(p.at.draws, 1); p.step(8000); p.step(100); assert.equal(p.at.draws, 1); assert.equal(p.at.frames.length, 0);
  const calm = chip({ calm: true }); calm.S.show(); assert.equal(calm.at.frames.length, 0);
});
