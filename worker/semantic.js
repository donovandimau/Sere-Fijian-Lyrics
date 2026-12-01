/**
 * Search by meaning for Sere, shared by the embedding script (on Donovan's PC),
 * the Worker (live) and the tests, so a song and a question are turned into text
 * the same way everywhere. Plain ESM, no Node-only or browser-only APIs.
 *
 * Songs are embedded on the PC with Ollama (free); each visitor's question is
 * embedded on Cloudflare Workers AI with the same model. The answer is song ids
 * only: the page shows its own cards for them, so no lyric text leaves the site's
 * own files and nothing from the other collections is copied in.
 */

export const MODEL_LOCAL = 'qwen3-embedding:0.6b';            // Ollama, used for the songs
export const MODEL_CLOUD = '@cf/qwen/qwen3-embedding-0.6b';   // Workers AI, used for each question
export const DIMS = 512;                                      // first 512 of 1,024 (Matryoshka cut)
export const MAX_QUESTION = 160;                              // longer than any title or remembered line
// No "Fijian" in the instruction: with it, junk ("ok", "123", "test", "asdf qwer") scored 0.59–0.62, above
// many real searches, so no cut-off could separate them. Measured 1 Dec 2026 with this wording on 25 real
// searches and 25 off-topic ones: at 0.47, 15 real searches keep results and no off-topic one shows any.
// The real searches left out mostly found the wrong songs anyway ("rotuman song", "hindi song",
// "song about the sea", "happy party song"); the word search above still runs for them.
export const MIN_SCORE = 0.47;                                // below this the page shows nothing
export const INSTRUCTION = 'Given a search, retrieve the songs that match it by meaning, mood, occasion or theme';
/** Changes when the instruction or the cut-off changes, so cached answers never outlive either. */
export const ANSWER_VERSION = textHash(INSTRUCTION + '|' + MIN_SCORE);

const clean = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const firstLines = (text, n) => String(text ?? '').split('\n').map(clean).filter(Boolean).slice(0, n).join(' / ');

/**
 * The text embedded for one song. cat is what categories.js worked out for it
 * (style, genre name, occasion names), passed in so this file needs no globals.
 * Full-lyric songs add their English translation and the start of the Fijian words;
 * catalogue entries have only what Sere already lists about them.
 */
export function songDoc(song, cat = {}) {
  const head = [clean(song.title), clean(song.artist)].filter(Boolean).join(' — ');
  const labels = [cat.style, cat.genre, ...(cat.occasions || []), song.type, String(song.genre || '').replace(/^unspecified \((.*)\)$/, '$1'), song.language]
    .map(clean).filter((v, i, a) => v && v !== 'unspecified' && a.findIndex(w => w.toLowerCase() === v.toLowerCase()) === i);
  const lines = [head];
  if (labels.length) lines.push(labels.join('; '));
  if (song.translationEnglish) lines.push(firstLines(song.translationEnglish, 24));
  if (song.lyricsFijian) lines.push(firstLines(song.lyricsFijian, 12));
  return lines.join('\n');
}

/** Qwen3 embeddings expect the task instruction on the question only, never on the songs. */
export const queryText = question => `Instruct: ${INSTRUCTION}\nQuery: ${question}`;

/** Questions are matched in one normal form, so the edge cache serves repeats. */
export const normaliseQuestion = question => String(question ?? '').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, MAX_QUESTION);

/** FNV-1a, hex. Marks the exact text a vector was made from, so only changed songs are embedded again. */
export function textHash(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

/** Cut to DIMS and make unit length. */
export function prepare(vector) {
  const v = Array.from(vector).slice(0, DIMS);
  const norm = Math.sqrt(v.reduce((sum, x) => sum + x * x, 0)) || 1;
  return v.map(x => x / norm);
}

/** int8 with one scale per vector: v[i] ≈ q[i] * scale. */
export function quantise(vector) {
  const v = prepare(vector);
  const max = v.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
  const scale = max / 127 || 1;
  const q = new Int8Array(DIMS);
  for (let i = 0; i < DIMS; i++) q[i] = Math.round((v[i] ?? 0) / scale);
  return { q, scale: Number(scale.toPrecision(7)) };
}

/** Rank every stored song against a prepared question vector. rows: N × DIMS int8. */
export function rank(question, rows, scales, top = 12) {
  const scores = new Float32Array(scales.length);
  for (let r = 0; r < scales.length; r++) {
    let dot = 0;
    const offset = r * DIMS;
    for (let i = 0; i < DIMS; i++) dot += (rows[offset + i] ?? 0) * (question[i] ?? 0);
    scores[r] = dot * (scales[r] ?? 0);
  }
  return Array.from(scores.keys()).sort((a, b) => scores[b] - scores[a]).slice(0, top).map(r => ({ r, score: scores[r] }));
}
