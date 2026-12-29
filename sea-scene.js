// The moving sea behind the words of a lyric video in the studio. studio.js fetches this only when someone chooses a sea.
// moving-sea.js draws it, and is the same file as in Music Studio (repo dimau-music-studio): this one tells it what it needs
// to know about Sere's studio, and listens to the song. Everything stays on the device.
import './moving-sea.js?v=20261229-sea';

const Sea = globalThis.MovingSea;
export const LONGEST = 15 * 60, BIGGEST = 150 * 1024 * 1024;      // as for transcribing: more would not fit in a phone's memory

/** page: { playing(), exporting(), scene(), redraw() } */
export async function openSea(page) {
  let heard = null;
  // The names moving-sea.js asks its page for.
  Object.assign(globalThis, {
    dmsPlaying: () => page.playing() || page.exporting(),
    dmsVideoSong: () => (page.exporting() ? {} : null),
    dmsOwnPicture: () => false,
    dmsDraw: page.redraw,
    getSong: () => ({ vPic: page.scene() }),
    BeatPictures: { recording: () => ({ sound: heard }) },
  });
  await Sea.load();
  return {
    /** Draws the sea of this moment. sound: what listen() made of the song, or null while it is not known. */
    draw(context, id, time, width, height, duration, sound) {
      heard = sound?.level ? sound : null;
      Sea.follow({ dur: duration }, { vSource: 'own' });
      return Sea.draw(context, id, time, 'gentle', width, height);
    },
    show: Sea.show,
  };
}

/** How loud a song is all through and where its sounds start: { level, hits }, or { why: 'long' | 'unread' }. */
export async function listen(file, seconds, open = decode) {
  if (seconds > LONGEST || file.size > BIGGEST) return { why: 'long' };
  try {
    const sound = await open(await file.arrayBuffer());
    if (sound.duration > LONGEST) return { why: 'long' };
    return Sea.loudness(Array.from({ length: sound.numberOfChannels }, (_, i) => sound.getChannelData(i)), sound.sampleRate) || { why: 'unread' };
  } catch { return { why: 'unread' }; }
}

function decode(bytes) {
  const Offline = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  let context;
  try { context = new Offline(1, 1, 16000); } catch { context = new Offline(1, 1, 44100); }      // older iPhones know no lower rate
  return new Promise((done, failed) => { context.decodeAudioData(bytes, done, failed)?.catch?.(failed); });
}

/** What the line under the choices says. It promises only what this song will do. */
export function words(id, { track, busy, sound } = {}) {
  const sky = id === 'sea-by-night' ? 'the moon crosses the sky' : 'the sun rises, crosses and sets';
  if (!track) return 'The sea is behind your words. Add your music, and the waves will rise and fall with it.';
  if (busy) return 'The sea is behind your words. Listening to your song on this device, so that the waves can follow it…';
  if (!sound?.level) return `The sea is behind your words. ${sound?.why === 'long' ? 'This song is too long to follow' : 'The sound of this song could not be read'}, so the waves keep one height while ${sky}.`;
  if (!sound.level.some(v => v > 0)) return `The sea is behind your words. This recording is silent, so the water stays calm while ${sky}.`;
  return `The waves rise where your song is loud${sound.hits.length ? ', light glints on the water as sounds begin' : ''}, and ${sky} by the end.`;
}
