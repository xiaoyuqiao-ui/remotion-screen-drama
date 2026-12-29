import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { compile, atTime } from '../src/timeline.mjs';
const story = JSON.parse(fs.readFileSync(new URL('../story.json', import.meta.url)));
const build = (events) =>
  compile({ ...story, captions: [], scenes: [{ kind: 'desktop', time: '16:30', duration: 6, events }] })
    .scenes[0];
test('the supplied story compiles and seeks without side effects', () => {
  const { frames, scenes } = compile(story);
  assert.ok(frames > 0);
  for (const s of scenes) {
    const end = atTime(s, s.duration);
    atTime(s, 0);
    assert.deepEqual(atTime(s, s.duration), end);
  }
});
test('a deleted draft never enters the transcript, even after switching', () => {
  const s = build([
    { at: 0, kind: 'type', text: '你好👩‍🚀', duration: 1 },
    { at: 1, kind: 'erase', count: 1, duration: 0.3 },
    { at: 1.3, kind: 'focus', who: 'guide' },
    { at: 2, kind: 'focus', who: 'peer' },
    { at: 3, kind: 'send' },
    { at: 4, kind: 'typing', duration: 1 },
    { at: 4.5, kind: 'say', who: 'peer', text: 'Hi' },
  ]);
  assert.equal(atTime(s, 1).input, '你好👩‍🚀');
  assert.equal(atTime(s, 1.4).input, '');
  assert.equal(atTime(s, 2.3).input, '你好');
  assert.equal(atTime(s, 3).input, '');
  assert.equal(atTime(s, 4.1).typing, true);
  assert.equal(atTime(s, 4.6).typing, false);
  assert.deepEqual(
    atTime(s, 5).threads.peer.map((m) => m.text),
    ['你好', 'Hi'],
  );
  assert.equal(atTime(s, 0.4).threads.peer.length, 0);
});
test('invalid directions fail early', () => {
  assert.throws(() => build([{ kind: 'send', at: 0 }]), /nothing/);
  assert.throws(
    () =>
      build([
        { kind: 'type', at: 0, text: 'abc', duration: 2 },
        { kind: 'erase', at: 1, duration: 0.2 },
      ]),
    /overlap/,
  );
  assert.throws(() => build([{ kind: 'say', at: 6, who: 'peer', text: 'too late' }]), /scene/);
});

test('offline presence, visual cues and pending drafts are per conversation', () => {
  const scene = build([
    { at: 0, kind: 'say', who: 'guide', text: 'Go', shake: true },
    { at: 0, kind: 'offline' },
    { at: 0.2, kind: 'typing', duration: 1 },
    { at: 1, kind: 'online' },
    { at: 1.5, kind: 'focus', who: 'guide' },
    { at: 1.6, kind: 'type', duration: 0.8, text: 'ok' },
    { at: 2.5, kind: 'send' },
  ]);
  assert.equal(atTime(scene, 0.3).typing, false);
  assert.equal(atTime(scene, 0.3).threads.peer.length, 0);
  assert.equal(atTime(scene, 0.3).shake, -10);
  assert.equal(atTime(scene, 1.1).typing, true);
  assert.equal(atTime(scene, 2).nextSend, 2.5);
  assert.equal(atTime(scene, 3).threads.guide.at(-1).text, 'ok');
});
test('subtitles cannot overlap and frame offsets are cumulative', () => {
  const draft = {
    ...story,
    scenes: [
      { kind: 'note', duration: 1.22, text: '草稿' },
      { kind: 'image', duration: 1.18, src: 'view.jpg' },
    ],
    captions: [],
  };
  const film = compile(draft);
  assert.deepEqual(
    film.scenes.map((s) => s.from),
    [0, 37],
  );
  assert.equal(film.frames, 72);
  assert.throws(
    () =>
      compile({
        ...draft,
        captions: [
          { start: 0, end: 2, text: 'Hi' },
          { start: 1, end: 2.1, text: 'Bye' },
        ],
      }),
    /Captions/,
  );
});
