import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createMusic, FADE_OUT, VOLUME } from './music.js';

const settle = () => new Promise((resolve) => setTimeout(resolve, 5));
const afterFade = () => new Promise((resolve) => setTimeout(resolve, FADE_OUT * 1000 + 60));

function setup({ stored = {}, storage, fetchTrack, blocked = false } = {}) {
  const log = { fetched: [], sources: [], contexts: 0 };
  const listeners = {};
  const doc = {
    hidden: false,
    addEventListener: (type, fn) => { listeners[type] = fn; },
    fire: (type) => listeners[type]?.(),
  };
  const ctx = {
    state: 'suspended',
    currentTime: 0,
    destination: {},
    blocked,
    resume: async () => { if (!ctx.blocked) ctx.state = 'running'; },
    suspend: async () => { ctx.state = 'suspended'; },
    decodeAudioData: async (data) => ({ data }),
    createGain: () => {
      const gain = {
        value: 1,
        cancelScheduledValues() {},
        setValueAtTime(v) { gain.value = v; },
        linearRampToValueAtTime(v) { gain.value = v; },
      };
      log.gain = gain;
      return { gain, connect() {} };
    },
    createBufferSource: () => {
      const source = { started: false, stopped: false, connect() {}, disconnect() {}, start() { source.started = true; }, stop() { source.stopped = true; } };
      log.sources.push(source);
      return source;
    },
  };
  const music = createMusic({
    tracks: { debater: 'debater.m4a', judge: 'judge.m4a' },
    createContext: () => { log.contexts += 1; return ctx; },
    fetchTrack: fetchTrack ?? (async (url) => { log.fetched.push(url); return new ArrayBuffer(8); }),
    storage: storage ?? { getItem: (k) => stored[k] ?? null, setItem: (k, v) => { stored[k] = v; } },
    doc,
  });
  return { music, ctx, doc, log, stored };
}

const playing = ({ ctx, log }) => ctx.state === 'running' && log.gain.value === VOLUME && log.sources.some((s) => s.started && !s.stopped);

test('downloads nothing until a lookup, then loops the track for that role', async () => {
  const t = setup();
  assert.equal(t.log.contexts, 0);
  t.music.prepare('judge');
  await settle();
  assert.deepEqual(t.log.fetched, ['judge.m4a']);
  assert.equal(t.log.sources.length, 0);
  t.music.start('judge');
  await settle();
  assert.ok(playing(t));
  assert.equal(t.log.sources[0].loop, true);
  assert.deepEqual(t.log.fetched, ['judge.m4a']);
});

test('pausing suspends the track and playing again carries on with the same one', async () => {
  const t = setup();
  t.music.start('debater');
  await settle();
  t.music.setPaused(true);
  await afterFade();
  assert.equal(t.ctx.state, 'suspended');
  t.music.setPaused(false);
  await settle();
  assert.ok(playing(t));
  assert.equal(t.log.sources.length, 1);
});

test('a quick pause and play is not suspended by the earlier fade', async () => {
  const t = setup();
  t.music.start('debater');
  await settle();
  t.music.setPaused(true);
  t.music.setPaused(false);
  await afterFade();
  assert.ok(playing(t));
});

test('switching tabs silences it at once, and coming back resumes it', async () => {
  const t = setup();
  t.music.start('debater');
  await settle();
  t.doc.hidden = true;
  t.doc.fire('visibilitychange');
  assert.equal(t.ctx.state, 'suspended');
  t.doc.hidden = false;
  t.doc.fire('visibilitychange');
  await settle();
  assert.ok(playing(t));
});

test('stopping ends the track, and coming back to the tab does not revive it', async () => {
  const t = setup();
  t.music.start('debater');
  await settle();
  t.music.stop();
  await afterFade();
  assert.ok(t.log.sources[0].stopped);
  t.doc.fire('visibilitychange');
  await settle();
  assert.equal(t.ctx.state, 'suspended');
});

test('leaving while the track loads does not start it later', async () => {
  let finish;
  const t = setup({ fetchTrack: () => new Promise((resolve) => { finish = resolve; }) });
  t.music.start('debater');
  t.music.stop();
  finish(new ArrayBuffer(8));
  await settle();
  assert.equal(t.log.sources.length, 0);
});

test('when muted, nothing downloads until sound is turned on', async () => {
  const t = setup({ stored: { musicMuted: '1' } });
  t.music.prepare('debater');
  t.music.start('debater');
  await settle();
  assert.equal(t.music.isMuted(), true);
  assert.deepEqual(t.log.fetched, []);
  t.music.setMuted(false);
  await settle();
  assert.ok(playing(t));
  assert.equal(t.stored.musicMuted, '0');
});

test('a blocked start recovers on the next click', async () => {
  const t = setup({ blocked: true });
  t.music.start('debater');
  await settle();
  assert.equal(t.ctx.state, 'suspended');
  t.ctx.blocked = false;
  t.doc.fire('click');
  await settle();
  assert.ok(playing(t));
});

test('no audio, network or storage: stays silent without throwing', async () => {
  const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  const t = setup({ storage: broken, fetchTrack: async () => { throw new Error('offline'); } });
  t.music.start('debater');
  await settle();
  t.music.setMuted(true);
  assert.equal(t.music.isMuted(), true);
  assert.equal(t.log.sources.length, 0);

  const none = createMusic({ tracks: {}, createContext: () => { throw new Error('unsupported'); }, fetchTrack: async () => {}, storage: broken, doc: { addEventListener() {} } });
  none.prepare('judge');
  none.start('judge');
  none.setPaused(true);
  none.stop();
});
