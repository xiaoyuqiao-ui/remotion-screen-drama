// Rebuild the local cue track from exactly the same event frames as the picture.
import { mkdirSync, readFileSync, writeFileSync, realpathSync, statSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { relative, resolve, isAbsolute } from 'node:path';
import { compile } from '../src/timeline.mjs';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const story = JSON.parse(readFileSync('story.json', 'utf8'));
const film = compile(story);
for (const dir of ['out', 'public']) mkdirSync(dir, { recursive: true });
for (const asset of [
  story.audio,
  story.font,
  ...Object.values(story.people).map((p) => p.avatar),
  ...story.scenes.map((s) => s.src),
].filter(Boolean)) {
  if (
    typeof asset !== 'string' ||
    asset.includes('\\') ||
    asset.includes(':') ||
    isAbsolute(asset) ||
    asset.split('/').some((x) => !x || x === '.' || x === '..') ||
    asset === '_screen-fx.wav'
  )
    throw Error('Expected media path relative to public/');
  const file = realpathSync(resolve('public', asset)),
    rel = relative(realpathSync('public'), file);
  if (rel.startsWith('..') || isAbsolute(rel) || !statSync(file).isFile())
    throw Error('File must be inside public/');
}
const list = [];
for (const s of film.scenes) {
  list.push([s.from, 'scene', s.name ?? s.kind]);
  for (const e of s.events)
    if (e.kind === 'send' || e.kind === 'say')
      list.push([s.from + Math.round(e.at * story.fps), story.people[e.who].name, e.text]);
}
writeFileSync(
  'out/dialogue.json',
  JSON.stringify(
    list.map(([f, name, text]) => ({ frame: f, seconds: f / story.fps, name, text })),
    null,
    2,
  ) + '\n',
);
const stamp = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23).replace('.', ',');
const captions = story.captions ?? [];
if (captions.length)
  writeFileSync(
    'out/dialogue.srt',
    captions
      .map(({ start, end, text }, i) => [i + 1, stamp(start) + ' --> ' + stamp(end), text, ''].join('\n'))
      .join('\n') + '\n',
  );
else rmSync('out/dialogue.srt', { force: true });
console.log(story.title, film.frames, 'frames,', film.duration, 'seconds');
if (story.sound) writeEffects();

function writeEffects() {
  const hz = 48000,
    n = Math.round(film.duration * hz),
    wav = Buffer.alloc(44 + n * 2);
  wav.write('RIFF');
  wav.writeUInt32LE(36 + n * 2, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(hz, 24);
  wav.writeUInt32LE(hz * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(n * 2, 40);
  let seed = 31;
  function hit(sec, kind) {
    const start = Math.round(sec * hz);
    const ping = kind === 'say',
      weight = kind === 'send' ? 1.3 : kind === 'erase' ? 0.67 : 1;
    for (let i = 0; i < (ping ? 0.32 : 0.07) * hz && start + i < n; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      const u = i / hz,
        r = seed / 4294967296 - 0.5,
        w = 2 * Math.PI * u;
      const val = ping
        ? 0.19 * Math.sin(w * (920 + 1600 * u)) * Math.exp(-18 * u) * Math.min(1, i / 90)
        : weight *
          (0.31 * r * Math.exp(-138 * u) +
            0.17 * Math.sin(w * (kind === 'erase' ? 260 : 462)) * Math.exp(-91 * u) +
            0.09 * Math.sin(1510 * w) * Math.exp(-160 * u));
      const ix = 44 + 2 * (start + i);
      wav.writeInt16LE(
        Math.max(-30600, Math.min(30600, Math.round(wav.readInt16LE(ix) + val * 32767))),
        ix,
      );
    }
  }
  hit(0.02, 'key');
  for (const s of film.scenes) {
    const a = s.from / story.fps;
    if (s.kind === 'device')
      Array.from(s.word).forEach((_, i) => hit(a + (i * s.boot * 0.31) / s.word.length, 'key'));
    for (const e of s.events) {
      if (e.quiet) continue;
      if (e.changes)
        e.changes.forEach((c, i) => {
          if (c.trim()) hit(a + e.at + ((i + 0.5) * (e.end - e.at)) / e.changes.length, e.kind);
        });
      else if (['say', 'focus', 'send'].includes(e.kind)) hit(a + e.at, e.who === 'me' ? 'send' : e.kind);
    }
  }
  writeFileSync('public/_screen-fx.wav', wav);
}
