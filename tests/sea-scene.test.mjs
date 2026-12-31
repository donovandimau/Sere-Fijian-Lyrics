// The moving sea behind the words of a lyric video. Run: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { openSea, listen, words, LONGEST, BIGGEST } from '../sea-scene.js';
import { LyricRenderer } from '../video-renderer.js';
const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const RATE = 8000, Sea = globalThis.MovingSea;
const song = (secs, loud) => { const x = Float32Array.from({ length: secs * RATE }, (_, i) => Math.sin(i * .35) * loud(i / RATE)); return { duration: secs, sampleRate: RATE, numberOfChannels: 1, getChannelData: () => x }; };
const file = { size: 1000, arrayBuffer: async () => new ArrayBuffer(8) };
/** A drawing surface that writes down what is asked of it, and refuses a number that is not one. */
function surface() {
  const asked = [], stack = [], first = { fillStyle: '', strokeStyle: '', globalAlpha: 1, globalCompositeOperation: 'source-over', shadowBlur: 0, shadowColor: '' };
  let now = { ...first };
  const cx = new Proxy({}, {
    get: (_, k) => k === 'asked' ? asked : k === 'now' ? now : k in now ? now[k] : k === 'save' ? () => stack.push({ ...now }) : k === 'restore' ? () => { now = stack.pop() || now; }
      : (...a) => { a.forEach(v => { if (typeof v === 'number') assert.ok(Number.isFinite(v), `${String(k)} ${a}`); }); asked.push([k, ...a, now.fillStyle]); return k === 'measureText' ? { width: String(a[0]).length * 12 } : /Gradient/.test(String(k)) ? { addColorStop() {} } : undefined; },
    set: (_, k, v) => { now[k] = v; return true; },
  });
  return cx;
}
const page = (o = {}) => ({ playing: () => false, exporting: () => false, scene: () => 'sea-by-day', redraw() {}, ...o });
const sound = await listen(file, 40, async () => song(40, t => (t % 20 < 10 ? .05 : .8)));

test('a song is listened to on the device: quiet and loud are told apart', () => {
  assert.ok(Sea.at(sound.level, 15) - Sea.at(sound.level, 5) > .5);
});

test('a song that is too long, too big, broken or empty is said, and never stops the video', async () => {
  let opened = 0; const open = async () => { opened++; return song(5, () => .5); };
  assert.deepEqual(await listen(file, LONGEST + 1, open), { why: 'long' });
  assert.deepEqual(await listen({ ...file, size: BIGGEST + 1 }, 60, open), { why: 'long' }); assert.equal(opened, 0, 'not even opened');
  assert.deepEqual(await listen(file, 60, async () => ({ ...song(1, () => .5), duration: LONGEST + 5 })), { why: 'long' });
  assert.deepEqual(await listen(file, 60, async () => { throw new Error('broken'); }), { why: 'unread' });
  assert.deepEqual(await listen(file, 60, async () => ({ ...song(1, () => 0), getChannelData: () => new Float32Array(0) })), { why: 'unread' });
  assert.deepEqual(await listen(file, 60), { why: 'unread' }, 'no way to read sound on this device');
});

test('the line under the choices promises only what this song will do', async () => {
  const say = (o, id = 'sea-by-day') => words(id, { track: true, ...o });
  assert.match(words('sea-by-day', {}), /Add your music/);
  assert.match(say({ busy: true }), /Listening to your song on this device/);
  assert.match(say({ sound: { why: 'long' } }), /too long to follow, so the waves keep one height while the sun/);
  assert.match(say({ sound: { why: 'unread' } }, 'sea-by-night'), /could not be read, so the waves keep one height while the moon/);
  assert.match(say({ sound: await listen(file, 5, async () => song(5, () => 0)) }), /silent, so the water stays calm/);
  assert.match(say({ sound: { level: [.2, .8], hits: [1] } }), /waves rise where your song is loud, light glints/);
  assert.doesNotMatch(say({ sound: { level: [.2, .8], hits: [] } }), /glints/);
});

test('the sea of a moment follows this song, and the next song never keeps it', async () => {
  const sea = await openSea(page()), at = () => Sea.moment('sea-by-day', 15, 'gentle', 16, 9).swell;
  assert.equal(Sea.state(), 'plain', 'no graphics chip here: the plainer sea');
  for (const id of ['sea-by-day', 'sea-by-night']) for (const t of [0, 15, 40, 1e6]) for (const [w, h] of [[1280, 720], [720, 1280], [960, 960]]) assert.equal(sea.draw(surface(), id, t, w, h, 40, sound), true);
  sea.draw(surface(), 'sea-by-day', 15, 16, 9, 40, sound); const loud = at(); assert.ok(loud > .7);
  for (const none of [null, undefined, { why: 'long' }]) { sea.draw(surface(), 'sea-by-day', 15, 16, 9, 40, none); assert.ok(at() < .6); }
  assert.equal(sea.draw(surface(), '', 15, 16, 9, 40, sound), false);
  sea.draw(surface(), 'sea-by-day', 40, 16, 9, 40, sound); assert.ok(Sea.moment('sea-by-day', 40, 'gentle', 16, 9).x > .8, 'the sun is down at the end of the song');
});

test('on a device without a chip the sun is drawn after the sky is darkened for the words, so it is never grey', async () => {
  const sea = await openSea(page()), cx = surface(); sea.draw(cx, 'sea-by-day', 0, 1280, 720, 40, sound);
  const disc = cx.asked.findIndex(a => a[0] === 'arc'), dark = cx.asked.flatMap((a, i) => (a[0] === 'scale' && Math.abs(a[1] - 1280 * .62) < 1 ? [i] : [])), clips = cx.asked.flatMap((a, i) => (a[0] === 'rect' ? [[i, a[2]]] : []));
  assert.equal(dark.length, 2); assert.ok(dark[0] < disc && dark[1] > disc);
  assert.ok(clips.filter(([i]) => i < dark[1]).at(-1)[1] > 300, 'the second time only the water');
});

test('the sea shown for a moment when it is chosen never shifts the waves once the song has played', async () => {
  const was = [globalThis.requestAnimationFrame, performance.now]; let now = 1000, next = null, playing = false;
  globalThis.requestAnimationFrame = (f) => { next = f; }; performance.now = () => now;
  try {
    await openSea(page({ playing: () => playing })); const time = () => Sea.moment('sea-by-day', 5, 'gentle', 16, 9).time, first = time();
    Sea.show(); now += 3000; next(); assert.ok(time() > first + 2, 'it moves before the song is played');
    playing = true; assert.equal(time(), first); playing = false; assert.equal(time(), first, 'the same waves after a pause');
  } finally { [globalThis.requestAnimationFrame, performance.now] = was; }
});

test('a song that fails to be listened to never holds the video back', () => {
  assert.match(read('studio.js'), /seaFiles\.listen\([^\n]*\)\.catch\(\(\) => \(\{why: 'unread'\}\)\)\.then/);
});

const audio = () => Object.assign(new EventTarget(), { currentTime: 1, duration: 40, paused: true });
function video(options) {
  const cx = surface(), r = new LyricRenderer({ width: 0, height: 0, getContext: () => cx }, audio());
  cx.asked.length = 0; r.configure({ cues: [{ start: 0, end: 4, text: 'Isa lei' }, { start: 4, end: 8, text: 'Next' }], title: 'Isa', artist: 'Koro', ...options });
  return cx;
}
test('with a sea the plain colours are left out, and every word has a dark edge; without one nothing changes', () => {
  const plain = video({}), edges = (c) => c.asked.filter(a => a[0] === 'strokeText').length;
  assert.equal(edges(plain), 0); assert.ok(plain.asked.some(a => a[0] === 'createRadialGradient'));
  let told; const sea = video({ backdrop: (_, ...a) => { told = a; return true; } });
  assert.deepEqual(told, [1, 1280, 720, 40]); assert.ok(!sea.asked.some(a => /Gradient/.test(a[0])));
  assert.ok(edges(sea) >= 7); assert.equal(sea.now.shadowBlur, 0);
  const said = (c) => c.asked.filter(a => a[0] === 'fillText').map(a => a[1]); assert.deepEqual(said(sea), said(plain), 'the same words in both');
});

test('a sea that cannot be drawn leaves the plain colours, never an empty video', () => {
  for (const backdrop of [() => false, () => { throw new Error('gone'); }]) assert.ok(video({ backdrop }).asked.some(a => a[0] === 'createRadialGradient'));
  assert.ok(video({ backdrop: (c) => { c.save(); c.globalAlpha = 0; throw new Error('halfway'); } }).asked.length);
});

test('the page: plain is the starting choice, the sea is fetched only when chosen, and all is one version', () => {
  const html = read('studio.html'), js = read('studio.js'), css = read('studio.css');
  const ids = [...html.matchAll(/name="scene" value="([^"]*)"( checked)?/g)].map(m => [m[1], !!m[2]]);
  assert.deepEqual(ids, [['', true], ['sea-by-day', false], ['sea-by-night', false]]);
  for (const [id] of ids.slice(1)) assert.ok(Sea.find(id));
  for (const m of html.matchAll(/src="(sere-sea-[^"]+)"/g)) assert.ok(statSync(new URL('../' + m[1], import.meta.url)).size < 16_000);
  assert.doesNotMatch(js, /^import .*sea-scene/m); assert.doesNotMatch(html, /src="[^"]*(moving-sea|sea-scene)\.js/);
  const tag = html.match(/studio\.js\?v=([\w-]+)"/)[1]; for (const [f, re] of [['studio.js', /sea-scene\.js\?v=([\w-]+?)\$/], ['studio.js', /video-renderer\.js\?v=([\w-]+)'/], ['sea-scene.js', /moving-sea\.js\?v=([\w-]+)'/], ['studio.html', /studio\.css\?v=([\w-]+)"/]]) assert.equal(read(f).match(re)[1], tag, f);
  assert.doesNotMatch(read('moving-sea.js') + read('sea-scene.js'), /fetch\(|https?:\/\/|XMLHttp|sendBeacon/, 'nothing is sent');
  assert.match(css, /\.scene-choice/);
});

test('a project keeps its sea; an older one opens with the plain colour', () => {
  const js = read('studio.js');
  assert.match(js, /format:'sere-project'[^\n]*scene:scene\(\)/); assert.match(js, /setScene\(project\.scene\); sceneChanged\(\)/);
  assert.match(js, /SCENES\.includes\(id\) \? id : ''/);
});
