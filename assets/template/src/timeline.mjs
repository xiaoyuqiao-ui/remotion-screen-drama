// Times inside a scene are in seconds. All boundaries are quantized to a frame.
const chars = (s) =>
  Array.from(new Intl.Segmenter('zh', { granularity: 'grapheme' }).segment(s), (x) => x.segment);
const present = (s) => typeof s === 'string' && !!s.trim();
const positive = (x) => Number.isFinite(x) && x > 0;
export function compile(story) {
  if (story.fps !== 30 || !Array.isArray(story.scenes) || !story.scenes.length)
    throw Error('Expected fps=30 and non-empty scenes');
  if (!present(story.title) || !/^\d{4}$/.test(String(story.year)))
    throw Error('Provide title and four-digit year');
  for (const id of ['me', 'peer', 'guide'])
    if (!present(story.people?.[id]?.name)) throw Error('Missing people.' + id + '.name');
  let offset = 0;
  const scenes = story.scenes.map((s, i) => {
    const check = (test, why) => {
      if (!test) throw Error('Scene ' + (i + 1) + ' · ' + why);
    };
    const frame = (seconds) => Math.round(seconds * story.fps);
    const length = frame(s.duration);
    check(positive(s.duration) && length > 0, 'bad duration');
    check(['desktop', 'title', 'device', 'image', 'note'].includes(s.kind), 'unknown scene kind');
    if (['title', 'note'].includes(s.kind)) check(present(s.text), 'missing text');
    if (s.kind === 'device')
      check(
        present(s.word) && present(s.meaning) && positive(s.boot) && s.boot < s.duration,
        'provide word, meaning, boot',
      );
    if (['desktop', 'device'].includes(s.kind))
      check(/^([01]\d|2[0-3]):[0-5]\d$/.test(s.time), 'expected HH:MM');
    if (s.kind === 'image') check(present(s.src), 'missing image src');
    if (s.dual != null)
      check(Number.isFinite(s.dual) && s.dual >= 0 && s.dual < s.duration, 'invalid dual');
    const contact = (id) => ['peer', 'guide'].includes(id);
    let active = s.active ?? (s.kind === 'device' ? 'guide' : 'peer');
    check(contact(active), 'invalid active contact');
    const startContact = active,
      drafts = { peer: '', guide: '' };
    let prev = -1,
      busyUntil = 0;
    const events = (s.events ?? []).map((e, n) => {
      const at = frame(e.at),
        end = frame(e.at + (e.duration ?? 0));
      const err = (why) => 'event ' + (n + 1) + ' ' + why;
      check(
        Number.isFinite(e.at) && e.at >= 0 && at >= prev && at < length,
        err('out of order or out of scene'),
      );
      prev = at;
      check(
        ['type', 'erase', 'send', 'say', 'focus', 'typing', 'offline', 'online', 'shake'].includes(e.kind),
        err('unknown kind'),
      );
      if (['type', 'erase', 'typing'].includes(e.kind))
        check(positive(e.duration) && at < end && end <= length, err('bad duration'));
      if (['focus', 'type', 'erase', 'send'].includes(e.kind))
        check(at >= busyUntil, err('overlaps input'));
      if (e.kind === 'focus') {
        check(contact(e.who), err('bad target'));
        active = e.who;
      }
      if (e.kind === 'say')
        check((contact(e.who) || e.who === 'me') && present(e.text), err('say requires who and text'));
      const target = e.kind === 'say' && e.who !== 'me' ? e.who : active;
      const action = { ...e, target, at: at / story.fps, end: end / story.fps };
      if (['type', 'erase'].includes(e.kind)) {
        busyUntil = end;
        const before = chars(drafts[target]);
        let delta;
        if (e.kind === 'type') {
          check(typeof e.text === 'string' && e.text.length > 0, err('missing text'));
          delta = chars(e.text);
          drafts[target] += e.text;
        } else {
          const count = e.count ?? before.length;
          check(Number.isInteger(count) && count > 0 && count <= before.length, err('bad erase count'));
          delta = before.slice(-count);
          drafts[target] = before.slice(0, -count).join('');
        }
        action.before = before;
        action.changes = delta;
      }
      if (e.kind === 'send') {
        check(present(drafts[target]), err('nothing to send'));
        action.text = drafts[target];
        action.who = 'me';
        drafts[target] = '';
      }
      return action;
    });
    const item = { ...s, active: startContact, events, from: offset, length, duration: length / story.fps };
    offset += length;
    return item;
  });
  let prev = 0;
  for (const c of story.captions ?? []) {
    if (
      !Number.isFinite(c.start) ||
      !Number.isFinite(c.end) ||
      c.start < prev ||
      c.end <= c.start ||
      c.end > offset / story.fps ||
      !present(c.text)
    )
      throw Error('Captions must be ordered, readable and within the film');
    prev = c.end;
  }
  return { scenes, frames: offset, duration: offset / story.fps };
}

export function atTime(scene, t) {
  const state = {
    active: scene.active,
    threads: { guide: [], peer: [] },
    input: '',
    typing: false,
    offline: false,
    shake: -10,
    send: -10,
    nextSend: 1e6,
  };
  const drafts = { peer: '', guide: '' },
    typing = {},
    sent = {},
    shakes = {};
  for (const e of scene.events) {
    const k = e.target;
    if (e.at > t) {
      if (e.kind === 'send' && k === state.active) {
        state.nextSend = e.at;
        break;
      }
      continue;
    }
    if (e.kind === 'focus') state.active = k;
    if (e.kind === 'shake' || e.shake) shakes[k] = e.at;
    if (e.kind === 'offline' || e.kind === 'online') state.offline = e.kind === 'offline';
    if (e.kind === 'typing') typing[k] = e.end;
    if (e.kind === 'type' || e.kind === 'erase') {
      const n = Math.round(Math.min(1, (t - e.at) / (e.end - e.at)) * e.changes.length);
      drafts[k] =
        e.kind === 'type'
          ? e.before.join('') + e.changes.slice(0, n).join('')
          : e.before.slice(0, e.before.length - n).join('');
    }
    if (e.kind === 'send' || e.kind === 'say') {
      state.threads[k].push({ at: e.at, who: e.who, text: e.text, highlight: !!e.highlight });
      if (e.kind === 'send') {
        drafts[k] = '';
        sent[k] = e.at;
      }
      if (e.who !== 'me') typing[k] = 0;
    }
  }
  state.input = drafts[state.active];
  state.send = sent[state.active] ?? -10;
  state.shake = shakes[state.active] ?? -10;
  state.typing = t < typing[state.active] && !(state.active === 'peer' && state.offline);
  return state;
}
