// Reads songs.js, catalogue.js and categories.js (browser scripts that set window.*)
// in a sandbox, for the embedding script and the tests. Returns every song with the
// labels categories.js gives it on the page: { song, cat: { style, genre, occasions } }.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

export function loadSongs(root = process.cwd()) {
  const window = {};
  const sandbox = vm.createContext({ window, console });
  for (const file of ['songs.js', 'catalogue.js', 'categories.js']) {
    vm.runInContext(readFileSync(join(root, file), 'utf8'), sandbox, { filename: file });
  }
  const cats = window.SERE_CATEGORIES;
  const label = s => s.cat ? {
    style: s.cat.style,
    genre: cats.genreName(s.cat.genre),
    occasions: s.cat.occasions.map(cats.occasionName),
  } : {};
  return [...(window.SONGS || []), ...(window.CATALOGUE || [])].map(song => ({ song, cat: label(song) }));
}
