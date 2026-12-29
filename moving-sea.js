// A sea that moves behind the words of a lyrics video. The waves rise with the loudness of the song, light glints on the
// water on each beat, and the sun or the moon crosses the sky from the first note to the last. Drawn on the device: with its
// graphics chip where it has one, else in a plainer way. Nothing is fetched, sent or charged.
// Everything is worked out from the moment in the song, so the preview and the video show the same.
(function (root) {
  const LIST = [
    { id: 'sea-by-day', name: 'Moving sea, sunrise to sunset', moving: true },
    { id: 'sea-by-night', name: 'Moving sea, moonlight', moving: true },
  ];
  const find = (id) => LIST.find(p => p.id === id) || null;
  const small = (id) => `/photos/${id}-small-20261229.webp`;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), blend = (a, b, k) => a + (b - a) * k;

  /* ---------- the song ---------- */
  const RATE = 20;      // how many times a second the loudness is kept
  const CALM = .42;     // the height of the waves while the song is not known
  /** How loud a song is all through, 0 to 1, evened out so that the sea swells and never jumps. One that is as loud all through stays in the middle. */
  function loudness(channels, rate) {
    const len = channels[0]?.length || 0, n = Math.ceil(len / rate * RATE);
    if (!n) return null;
    const raw = new Float32Array(n), box = rate / RATE, skip = Math.max(1, Math.floor(box / 300));
    for (let i = 0; i < n; i++) {
      let e = 0, k = 0;
      for (const c of channels) for (let j = Math.floor(i * box), to = Math.min(len, Math.floor((i + 1) * box)); j < to; j += skip) { e += c[j] * c[j]; k++; }
      raw[i] = Math.sqrt(e / Math.max(1, k));
    }
    const sorted = Float32Array.from(raw).sort(), top = sorted[Math.floor((n - 1) * .95)], low = sorted[Math.floor((n - 1) * .1)];
    if (!(top > 1e-5)) return { level: new Float32Array(n), hits: [] };      // silence: a calm sea
    const wide = 16, flat = new Float32Array(n);
    let sum = 0, a = 0, b = 0;      // the middle of a second and a half
    for (let i = 0; i < n; i++) {
      while (b < Math.min(n, i + wide)) sum += Math.min(raw[b++], top);
      while (a < i - wide) sum -= Math.min(raw[a++], top);
      flat[i] = sum / (b - a);
    }
    let max = 0, min = Infinity; for (const v of flat) { if (v > max) max = v; if (v < min) min = v; }
    const span = max - Math.min(min, low), level = flat.map(v => clamp(blend(.6, (v - max + span) / (span || 1), clamp(span / max / .3))));
    // Where a sound clearly starts, for a song whose beat could not be found.
    const hits = []; let last = -9;
    for (let i = 1; i < n; i++) if (raw[i] - raw[i - 1] > top * .22 && i - last > RATE * .4) { hits.push(i / RATE); last = i; }
    return { level, hits };
  }
  function at(level, t) {
    if (!level?.length) return CALM;
    const x = clamp(t * RATE, 0, level.length - 1), i = Math.floor(x);
    return blend(level[i], level[Math.min(i + 1, level.length - 1)], x - i);
  }
  const IN_BAR = { '4/4': 4, '3/4': 3, '2/4': 2, '6/8': 2 };
  /** The beats between the starts of bars. A bar that is short, or runs on, gets as many as it has room for. */
  function beats(bars, meter) {
    if (!bars || bars.length < 2) return [];
    const gaps = bars.slice(1).map((b, i) => b - bars[i]), usual = [...gaps].sort((a, b) => a - b)[gaps.length >> 1], each = IN_BAR[meter] || 4, out = [];
    bars.forEach((b, i) => {
      const gap = gaps[i] ?? usual, n = Math.abs(gap / usual - 1) < .15 ? each : Math.max(1, Math.round(gap / usual * each));
      for (let k = 0; k < n; k++) out.push(b + gap * k / n);
    });
    return out;
  }
  /** The last beat before a moment: its number, and how long ago it was. */
  function lastBeat(list, t) {
    let a = 0, b = list.length; while (a < b) { const m = (a + b) >> 1; if (list[m] <= t) a = m + 1; else b = m; }
    return a ? { n: a, ago: t - list[a - 1] } : { n: 0, ago: 99 };
  }

  let song = { level: null, beats: [], end: 0 };
  const known = new WeakMap();      // the sound of a tune -> its loudness, worked out once
  /** Which song the next frames belong to: the page says so before each one. */
  function follow(tl, s) {
    const own = s.vSource === 'own', end = tl ? (Number.isFinite(tl.end) ? tl.end : tl.dur) || 0 : 0;
    let heard = null, bars = tl?.bars;
    if (own) { const r = root.BeatPictures?.recording?.(s); heard = r?.sound || null; bars = r?.bars; }
    else if (tl?.buf?.getChannelData) {
      heard = known.get(tl.buf);
      if (!heard) known.set(tl.buf, heard = loudness(Array.from({ length: tl.buf.numberOfChannels }, (_, c) => tl.buf.getChannelData(c)), tl.buf.sampleRate) || {});
    }
    if (song.heard === heard && song.bars === bars && song.meter === s.meter) { song.end = end; return; }
    const list = beats(bars, s.meter);
    song = { heard, bars, meter: s.meter, end, level: heard?.level, beats: list.length ? list : heard?.hits || [] };
  }

  /* ---------- the light at each moment ---------- */
  const rgb = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const TIMES = [      // through the song: sunrise, morning, midday, afternoon, sunset
    [0, '#3d74c2', '#f08d86', '#ffbe70', '#155a8c', '#3aa0a8', '#ffb067'],
    [.2, '#1b7fdc', '#5fb4ea', '#fbc78a', '#0675a6', '#17b8b8', '#ffe0a6'],
    [.5, '#0a6fd6', '#2f9fe8', '#7fd0f4', '#0470a3', '#12c2bd', '#fff4d6'],
    [.78, '#2b78d6', '#74a8e2', '#fdb964', '#0a6699', '#1fafb0', '#ffcf86'],
    [1, '#3b479d', '#ec6a62', '#ffb75e', '#1c4681', '#3a86a0', '#ff8a5a'],
  ].map(([p, ...c]) => [p, ...c.map(rgb)]);
  const NIGHT = ['#071f5a', '#12488f', '#4b97c9', '#05305f', '#1793ad', '#dcecff'].map(rgb);
  /** The colours: top of the sky, its middle, the horizon, deep water, water with light through it, and the sun or moon. */
  function light(id, p) {
    if (id === 'sea-by-night') return NIGHT;
    let i = 0; while (i < TIMES.length - 2 && TIMES[i + 1][0] < p) i++;
    const a = TIMES[i], b = TIMES[i + 1], k = clamp((p - a[0]) / (b[0] - a[0])), e = k * k * (3 - 2 * k);
    return a.slice(1).map((c, j) => c.map((v, m) => blend(v, b[j + 1][m], e)));
  }
  const SHADE = { 'sea-by-day': .22, 'sea-by-night': .06 };      // how far it is darkened, so that white words read clearly
  const PACE = { still: 0, gentle: 1, lively: 1.7 };
  /** Everything a frame needs. x and y of the sun or moon are parts of the width and height, from the top left. */
  function moment(id, t, motion, W, H) {
    t = Number.isFinite(t) ? Math.max(0, t) : 0;
    if (root.dmsPlaying?.()) peeked = 0;      // once the song has played, a pause never moves the waves on
    const p = song.end > 0 ? clamp(t / song.end) : 0, sky = W > H ? .55 : .53, v = PACE[motion] ?? 1, b = lastBeat(song.beats, t);
    return {
      id, p, sky, time: 40 + (t + peeked) * v, swell: v ? at(song.level, t) : CALM,
      x: blend(.14, .86, p), y: sky - (.035 + .83 * sky * Math.sin(Math.PI * p)), colours: light(id, p),
      beat: b.n, glint: v ? Math.exp(-b.ago * 4.2) * Math.min(1, b.ago / .03 + .35) : 0,
    };
  }

  /* ---------- drawn by the graphics chip ---------- */
  const SHADER = `precision highp float;
uniform vec2 size; uniform float sky, time, swell, glint, night, shade; uniform vec3 sun, top, mid, low, deep, lit, glow;
const float EYE = 2.3;
float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float cloud(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s; }

// One wave: crests sharper than troughs, going at the speed deep water gives its length. Returns height and slope.
vec3 wave(vec2 p, vec2 d, float k, float a, float at){
  float w = dot(d, p) * k + time * sqrt(9.8 * k) * .62 + at, c = .5 + .5 * sin(w), q = c * c;
  return vec3(2. * a * q * c - .62 * a, d * (3. * a * k * q * cos(w)));
}
float rise(){ return .1 + .5 * swell; }
vec3 big(vec2 p){
  float r = rise();
  p += .35 * vec2(sin(p.y * .21 + 1.3), sin(p.x * .17));
  return wave(p, vec2(.17, .985), .42, .56 * r, 0.) + wave(p, vec2(-.42, .907), .61, .34 * r, 1.7)
       + wave(p, vec2(.62, .785), .93, .2 * r, 4.1) + wave(p, vec2(-.13, .99), 1.47, .12 * r, 2.6);
}
vec2 ripples(vec2 p, float far){
  vec2 s = vec2(0.); float k = 2.3, a = .052 * (.55 + .75 * swell), r = 1.1;
  for (int i = 0; i < 9; i++) {
    float keep = clamp(1.5 - k * far * .0075, 0., 1.);
    s += keep * wave(p + s * .22, vec2(sin(r), cos(r)), k, a, r * 5.).yz;
    k *= 1.37; a *= .74; r += 2.4 + .3 * float(i);
  }
  return s;
}
vec3 air(vec3 d){
  float h = max(d.y, 0.);
  vec3 c = mix(low, mid, smoothstep(0., .2, h)); c = mix(c, top, smoothstep(.12, .62, h));
  float s = max(dot(d, sun), 0.);
  return c + glow * (1. - .8 * c) * (.2 * pow(s, 9.) + .5 * pow(s, 170.)) * (1. - .45 * night);      // light over light never burns out
}
vec3 above(vec3 d){
  vec3 c = air(d); float s = dot(d, sun), h = max(d.y, 0.), r = length(d.xy / d.z - sun.xy / sun.z);      // r: how far from the middle of the sun, round wherever it stands
  if (night > .5) {
    vec2 g = vec2(atan(d.x, d.z), d.y) * 95., i = floor(g); float k = hash(i);
    vec2 at = fract(g) - .5 - .55 * (vec2(hash(i + 3.1), hash(i + 8.7)) - .5);
    c += step(.9, k) * smoothstep(.16, .0, length(at)) * (.45 + .55 * sin(time * (1. + k * 2.) + k * 90.)) * smoothstep(.02, .2, h);
  }
  float wide = (night > .5 ? .05 : .044) * min(1., .45 + .5 * size.x / size.y), disc = smoothstep(wide, wide * .93, r);
  if (night > .5) { vec2 q = (d.xy / d.z - sun.xy / sun.z) * 34.; c = mix(c, vec3(.95, .97, 1.) * (.8 + .3 * smoothstep(.3, .7, cloud(q + 4.))), disc); }
  else c = mix(c, mix(glow, vec3(1.), .72) * 1.12, disc);
  vec2 q = d.xz / (h + .1) * .62 + vec2(time * .012, time * .004);
  float n = cloud(q), n2 = cloud(q + normalize(sun.xz + .001) * .22 + vec2(0., .1));
  float thick = smoothstep(.5, .78, n) * smoothstep(.015, .13, h) * (night > .5 ? .5 : .85);
  vec3 white = mix(mix(low, vec3(1.), .6), glow, .25), under = mix(mid, low, .45) * .86;
  if (night > .5) { white = vec3(.5, .68, .9); under = vec3(.11, .27, .5); }
  vec3 body = mix(under, white, clamp(.55 + (n - n2) * 3.4, 0., 1.)) + glow * .4 * pow(max(s, 0.), 14.);
  return mix(c, body, thick);
}
void main(){
  vec2 q = (vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) - vec2(.5 * size.x, sky * size.y)) / size.y;
  vec3 d = normalize(vec3(q.x, -q.y, 1.)), c;
  if (d.y > -.0015) c = above(d);
  else {
    // Along the line of sight, from the height of the highest crest down to the lowest trough.
    float high = 1.35 * rise(), a = max(0., (high - EYE) / d.y), b = (-high * .7 - EYE) / d.y, t = a, was = a, gap = 0.;
    vec3 w; vec2 p; float far = clamp((a - 60.) / 90., 0., 1.);
    if (a > 150.) { t = -EYE / d.y; }
    else {
      for (int i = 0; i < 26; i++) {
        t = mix(a, b, pow((float(i) + 1.) / 26., 1.3)); gap = EYE + d.y * t - big(d.xz * t).x * (1. - far);
        if (gap < 0.) break;
        was = t;
      }
      for (int i = 0; i < 6; i++) { float m = .5 * (was + t), g = EYE + d.y * m - big(d.xz * m).x * (1. - far); if (g < 0.) t = m; else was = m; }
      t = .5 * (was + t);
    }
    p = d.xz * t; w = big(p);
    float fade = 1. / (1. + t * t * .0006);
    vec2 slope = w.yz * fade + ripples(p, t) * (.35 + .65 * fade);
    vec3 n = normalize(vec3(-slope.x, 1., -slope.y)), v = -d; if (dot(n, v) < .04) n = normalize(n + v * (.04 - dot(n, v)));
    vec3 r = reflect(d, n); r.y = abs(r.y) + .01; r = normalize(r);
    float f = .02 + .98 * pow(1. - max(dot(n, v), 0.), 5.); f *= mix(1., .62, smoothstep(20., 120., t));
    float up = clamp(w.x / (high + .01) * .5 + .5, 0., 1.), toward = pow(max(dot(normalize(vec3(d.x, 0., d.z)), normalize(vec3(sun.x, 0., sun.z))), 0.), 6.);
    vec3 water = mix(deep, lit, .12 + .5 * up * up * (.35 + .65 * swell)) + lit * (.12 + .3 * toward) * up * up * up * clamp(1. - n.y + .35, 0., 1.);
    c = mix(water, air(r), f);
    float s = max(dot(r, sun), 0.), rough = mix(420., 60., smoothstep(4., 90., t));
    c += glow * (pow(s, rough) * (1.3 + 1.5 * glint) * mix(1., .4, smoothstep(30., 200., t)) + .1 * pow(s, 24.)) * (1. - .2 * night);
    // White water on the crests when the song is loud.
    float foam = smoothstep(.72, 1.02, up + .3 * (cloud(p * 1.9 + time * .12) - .5)) * smoothstep(.45, .95, swell) * smoothstep(46., 8., t);
    c = mix(c, mix(vec3(.93, .98, 1.), low, .25) * (night > .5 ? .72 : 1.), foam * .55 * smoothstep(.34, .68, noise(p * 7. + time * .5)));
    c = mix(c, air(vec3(d.x, .004, d.z)), smoothstep(45., 420., t) * .72);
  }
  c = clamp(c, 0., 1.); c = mix(pow(c, vec3(1. + shade)), c, smoothstep(.78, 1., dot(c, vec3(.3, .59, .11))));
  // Behind the words the colours are deeper, so that white ones read clearly. White light stays white: it never turns grey.
  vec2 e = gl_FragCoord.xy / size; e.y = 1. - e.y;
  float words = smoothstep(-.25, .3, e.x) * smoothstep(1.25, .7, e.x) * smoothstep(.12, .46, e.y) * smoothstep(1., .62, e.y);
  c = pow(c, vec3(1. + .62 * words * (1. - night)));
  c += (hash(gl_FragCoord.xy + fract(time)) - .5) / 160.;      // no stripes in the smooth parts of the sky
  gl_FragColor = vec4(clamp(c, 0., 1.), 1.);
}`;
  const NAMES = ['size', 'sky', 'time', 'swell', 'glint', 'night', 'shade', 'sun', 'top', 'mid', 'low', 'deep', 'lit', 'glow'];
  const SIZES = [1280, 960, 720, 540];      // the longer side it is drawn at: smaller when the device cannot keep up
  let chip = null, state = '', step = 0, gaps = [], before = 0;      // state: '' not tried, 'chip' or 'plain'
  function start() {
    try {
      const c = document.createElement('canvas'), gl = c.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
      if (!gl || !(gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)?.precision > 0)) return null;
      const make = (kind, text) => { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); return s; };
      const prog = gl.createProgram();
      gl.attachShader(prog, make(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, SHADER));
      gl.bindAttribLocation(prog, 0, 'p'); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
      gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const at = {}; for (const n of NAMES) at[n] = gl.getUniformLocation(prog, n);
      // The chip was taken away (a phone does that): the plainer sea takes over, and it comes back with the chip.
      c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (chip?.c === c) { chip = null; state = 'plain'; } });
      c.addEventListener('webglcontextrestored', () => { chip = start(); state = chip ? 'chip' : 'plain'; });
      return { c, gl, at };
    } catch { return null; }
  }
  function paintChip(m, w, h) {
    const { c, gl, at: u } = chip; if (gl.isContextLost()) return false;
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    gl.viewport(0, 0, w, h);
    const d = [(m.x - .5) * w / h, m.sky - m.y, 1], long = Math.hypot(...d);
    gl.uniform2f(u.size, w, h); gl.uniform1f(u.sky, m.sky); gl.uniform1f(u.time, m.time); gl.uniform1f(u.swell, m.swell); gl.uniform1f(u.glint, m.glint); gl.uniform1f(u.shade, SHADE[m.id] * 2);
    gl.uniform1f(u.night, m.id === 'sea-by-night' ? 1 : 0); gl.uniform3f(u.sun, d[0] / long, d[1] / long, d[2] / long);
    ['top', 'mid', 'low', 'deep', 'lit', 'glow'].forEach((n, i) => gl.uniform3fv(u[n], m.colours[i]));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  }
  /** Frames that keep coming late make the picture smaller, one step at a time. A tab left and opened again is one late frame only. */
  function keepUp(now) {
    if (before) gaps.push(now - before); before = now;
    if (gaps.length < 14) return;
    const usual = gaps.sort((a, b) => a - b)[7]; gaps = [];
    if (usual <= 42) return;
    if (step < SIZES.length - 1) step++; else if (usual > 90 && !root.dmsVideoSong?.()) state = 'plain';      // never halfway through a video being made
  }

  /* ---------- the plainer sea ---------- */
  const css = (c, a = 1) => `rgba(${c.map(v => Math.round(clamp(v) * 255)).join(',')},${a})`, mix = (a, b, k) => a.map((v, i) => blend(v, b[i], k));
  const chance = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function paintPlain(cx, m, W, H) {
    const dark = 1 - SHADE[m.id], [top, mid, low, deep, lit] = m.colours.map(c => c.map(v => v * dark)), glow = m.colours[5];
    const y0 = m.sky * H, sx = m.x * W, sy = m.y * H, u = Math.min(W, H), night = m.id === 'sea-by-night', was = cx.globalAlpha, how = cx.globalCompositeOperation;
    const ball = (x, y, w, h, c, a) => { cx.save(); cx.translate(x, y); cx.scale(w, h); const g = cx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, css(c, a)); g.addColorStop(.45, css(c, a * .45)); g.addColorStop(1, css(c, 0)); cx.fillStyle = g; cx.fillRect(-1, -1, 2, 2); cx.restore(); };
    const behind = () => ball(W * .5, H * .52, W * .62, H * .34, [.02, .12, .19], night ? .18 : .3);      // darker behind the words
    let g = cx.createLinearGradient(0, 0, 0, y0); g.addColorStop(0, css(top)); g.addColorStop(.62, css(mid)); g.addColorStop(1, css(low));
    cx.fillStyle = g; cx.fillRect(0, 0, W, y0 + 1);
    cx.save(); cx.beginPath(); cx.rect(0, 0, W, y0); cx.clip();
    if (night) for (let i = 0; i < 90; i++) { cx.fillStyle = `rgba(255,255,255,${.25 + .5 * Math.abs(Math.sin(m.time * (.4 + chance(i)) + i))})`; const r = u * (.0011 + .0016 * chance(i + 300)); cx.fillRect(chance(i + 100) * W, chance(i + 200) * y0 * .85, r, r); }
    behind();      // the sky before its sun or moon, so that this light is never greyed
    ball(sx, sy, u * .75, u * .75, glow, .5); ball(sx, sy, u * .2, u * .2, glow, .85);
    cx.fillStyle = css(mix(glow, [1, 1, 1], night ? .4 : .75)); cx.beginPath(); cx.arc(sx, sy, u * .047, 0, 7); cx.fill();
    // Thin clouds that drift.
    for (let i = 0; i < 34; i++) { const k = chance(i + 40), w = u * (.1 + .3 * chance(i + 60)), run = W + 2 * w; ball((chance(i + 80) * run + m.time * u * .006 * (1.2 - k)) % run - w, y0 * (.12 + .78 * k), w, w * (.1 + .08 * chance(i + 20)), mix(low, [1, 1, 1], night ? .25 : .6), night ? .16 : .34); }
    cx.restore();
    g = cx.createLinearGradient(0, y0, 0, H); g.addColorStop(0, css(mix(low, deep, .5))); g.addColorStop(.14, css(mix(low, deep, .82))); g.addColorStop(1, css(deep));
    cx.fillStyle = g; cx.fillRect(0, y0, W, H - y0);
    // Rows of waves, small and close together far off, long and slow near by.
    const rows = 26, gap = Math.max(10, W / 80);
    for (let i = 0; i < rows; i++) {
      const k = (i + .6) / rows, near = Math.pow(k, 1.9), y = y0 + (H - y0) * (near * 1.02 + .006), high = u * (.003 + .042 * near) * (.3 + m.swell), long = u * (.12 + 1.5 * near), go = m.time * (.55 + .25 * k) + i * 2.4;
      const line = (x) => { const a = .5 + .5 * Math.sin(x / long * 6.28 + go), b = .5 + .5 * Math.sin(x / long * 14.7 - go * .7 + i), c = .5 + .5 * Math.sin(x / long * 2.3 + go * .4 + i * 1.7); return y - high * (a * a * 1.1 + b * .28 + c * .9 - 1); };
      cx.beginPath(); cx.moveTo(0, H); for (let x = 0; x <= W + gap; x += gap) cx.lineTo(x, line(x)); cx.lineTo(W + gap, H); cx.closePath();
      g = cx.createLinearGradient(0, y - high, 0, y + high * 1.6 + u * (.006 + .05 * near)); g.addColorStop(0, css(mix(lit, low, .45 * (1 - k)), .5)); g.addColorStop(.35, css(mix(lit, deep, .5), .4)); g.addColorStop(1, css(deep, .42)); cx.fillStyle = g; cx.fill();
    }
    // The path of light on the water: many short glimmers that come and go.
    cx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 260; i++) {
      const n = i * 5 + 900, k = Math.pow(chance(n), 1.7), on = Math.sin(m.time * (1.3 + 2 * chance(n + 1)) + i * 1.9); if (on < 0) continue;
      const w = u * (.006 + .05 * k) * (.5 + chance(n + 2)), x = sx + (chance(n + 3) + chance(n + 4) - 1) * u * (.12 + .75 * k), y = y0 + (H - y0) * k + w * .1;
      cx.fillStyle = css(glow, on * (.5 - .22 * k) * (.75 + .5 * m.glint)); cx.beginPath(); cx.moveTo(x - w, y); cx.quadraticCurveTo(x, y - w * .13, x + w, y); cx.quadraticCurveTo(x, y + w * .13, x - w, y); cx.fill();
    }
    cx.globalAlpha = was; cx.globalCompositeOperation = how;
    cx.save(); cx.beginPath(); cx.rect(0, y0, W, H - y0); cx.clip(); behind(); cx.restore();      // and the water
  }
  /** Light that catches the water on the beat: small stars below the sun or moon, in new places each time. */
  function glints(cx, m, W, H) {
    if (m.glint < .03 || !m.beat) return;
    const u = Math.min(W, H), y0 = m.sky * H, c = mix(m.colours[5], [1, 1, 1], .7), was = cx.globalAlpha, how = cx.globalCompositeOperation;
    cx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {
      const n = m.beat * 41 + i * 7, k = .03 + .9 * Math.pow(chance(n), 1.5), x = m.x * W + (chance(n + 1) - .5) * u * (.16 + 1.15 * k), y = y0 + (H - y0) * k, r = u * (.006 + .026 * k) * (.5 + chance(n + 2)) * (.6 + .4 * m.glint);
      cx.globalAlpha = was * m.glint * (.45 + .55 * chance(n + 3));
      const g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, css(c, .95)); g.addColorStop(.25, css(c, .35)); g.addColorStop(1, css(c, 0));
      cx.fillStyle = g; cx.fillRect(x - r, y - r, r * 2, r * 2);
      cx.fillStyle = css(c, .8); cx.beginPath(); const s = r * .055;
      cx.moveTo(x - r * 1.5, y); cx.lineTo(x, y - s); cx.lineTo(x + r * 1.5, y); cx.lineTo(x, y + s); cx.moveTo(x, y - r); cx.lineTo(x + s, y); cx.lineTo(x, y + r); cx.lineTo(x - s, y); cx.fill();
    }
    cx.globalAlpha = was; cx.globalCompositeOperation = how;
  }

  /* ---------- for the page ---------- */
  function draw(cx, id, t, motion, W, H) {
    if (!find(id)) return false;
    const m = moment(id, t, motion, W, H); let done = false;
    if (state === 'chip' && chip) {
      if (root.dmsPlaying?.() || peek) keepUp(performance.now()); else before = 0;
      const k = Math.min(1, SIZES[step] / Math.max(W, H));
      if (paintChip(m, Math.round(W * k), Math.round(H * k))) { const q = cx.imageSmoothingQuality; cx.imageSmoothingQuality = 'high'; cx.drawImage(chip.c, 0, 0, W, H); cx.imageSmoothingQuality = q; done = true; }
    }
    if (!done) paintPlain(cx, m, W, H);
    glints(cx, m, W, H);
    return true;
  }
  /** Gets the sea ready: the chip is tried once on a small picture, and one that takes too long is not used. */
  async function load() {
    if (state) return true;
    state = 'plain'; chip = typeof document === 'undefined' ? null : start();
    if (!chip) return true;
    const m = moment('sea-by-day', 0, 'gentle', 320, 180), px = new Uint8Array(4), once = () => { const from = performance.now(); if (!paintChip(m, 320, 180)) return 1e3; chip.gl.readPixels(0, 0, 1, 1, chip.gl.RGBA, chip.gl.UNSIGNED_BYTE, px); return performance.now() - from; };
    once(); const took = Math.min(once(), once());      // the first one also gets the program ready
    if (took < 45) { state = 'chip'; step = took > 12 ? 2 : root.matchMedia?.('(pointer:coarse)')?.matches ? 1 : 0; } else chip = null;
    return true;
  }

  // The sea moves for a few seconds when it is chosen, so that it can be seen before the song is played.
  let peek = 0, peeked = 0;
  function show() {
    if (!root.requestAnimationFrame || root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
    const me = peek = performance.now(), from = me;
    const go = () => {
      const now = performance.now();
      if (peek !== me) return;
      if (now - from > 9000 || root.dmsPlaying() || !find(getSong().vPic) || root.dmsOwnPicture()) { peek = 0; return; }
      peeked = (now - from) / 1000; root.dmsDraw(); root.requestAnimationFrame(go);
    };
    root.requestAnimationFrame(go);
  }
  const uses = (s) => !!find(s.vPic) || String(s.vPics || '').split(',').some(find);
  /** A recording of one's own is listened to first, on the device, so that the sea can follow it. */
  const listens = (s) => uses(s) && s.vSource === 'own' && !root.dmsOwnVideo?.() && !!root.dmsMedia?.().src && !!root.BeatPictures?.recording;
  const here = (s) => !listens(s) || !root.BeatPictures.recording(s).busy;
  const ready = (s) => (here(s) ? null : root.BeatPictures.listen());
  /** What the line under the pictures says. */
  function words(id, s) {
    const what = id === 'sea-by-night' ? 'the moon crosses' : 'the sun rises, crosses and sets';
    if (s.vMotion === 'still') return `The sea is behind the words. Movement is set to Still, so the waves stand still while ${what}.`;
    if (s.vSource === 'own') {
      if (!root.dmsMedia?.().src) return 'The sea is behind the words. Load your recording, and the waves will rise and fall with it.';
      const r = root.BeatPictures?.recording?.(s);
      if (r?.busy) root.BeatPictures.listen();      // once for each recording
      if (r?.busy) return 'The sea is behind the words. Listening to your recording on this device, so that the waves can follow it.';
      if (!r?.sound) return `The sea is behind the words. ${r?.long ? 'This recording is too long to follow' : 'The sound of this recording could not be read'}, so the waves keep one height while ${what}.`;
    }
    return `The sea is behind the words. The waves rise when the song is loud, light glints on the water in time with it, and ${what} by the end.`;
  }
  if (typeof document !== 'undefined') document.getElementById('vMotion')?.addEventListener('change', () => root.ReadyPictures?.update());
  root.MovingSea = { LIST, find, small, loudness, at, beats, lastBeat, follow, moment, light, load, draw, show, here, ready, uses, words, state: (v) => { if (v) state = v; return state; } };
})(globalThis);
