// Background music for the stories. It uses Web Audio because iOS ignores volume changes on
// <audio>, so fades wouldn't work there. Anything that fails here leaves the story silent.

export const VOLUME = 0.3;
export const FADE_IN = 1.5; // s, when the story opens
export const FADE_OUT = 0.3; // s, also used when resuming
const MUTED_KEY = 'musicMuted';

export function createMusic({ track, createContext, fetchTrack, storage, doc }) {
  let ctx = null;
  let gain = null;
  let source = null;
  let active = false; // whether a story is on screen
  let paused = false;
  let suspendTimer = null;
  let muted = readMuted();
  let loading = null; // promise of the decoded track

  function readMuted() {
    try {
      return storage.getItem(MUTED_KEY) === '1';
    } catch {
      return false;
    }
  }

  function ensureContext() {
    if (ctx) return true;
    try {
      ctx = createContext();
      gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(ctx.destination);
      return true;
    } catch {
      ctx = null;
      return false;
    }
  }

  const resume = () => ctx.resume().catch(() => {});
  const suspend = () => ctx.suspend().catch(() => {});

  function load() {
    loading ??= fetchTrack(track)
      .then((data) => ctx.decodeAudioData(data))
      .catch(() => {
        loading = null; // try again next time
        return null;
      });
    return loading;
  }

  function fadeTo(value, seconds) {
    const now = ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(value, now + seconds);
  }

  const wanted = () => active && !paused && !muted && !doc.hidden;

  function endSource() {
    if (!source) return;
    source.stop();
    source.disconnect();
    source = null;
  }

  async function play() {
    clearTimeout(suspendTimer);
    resume();
    if (source) {
      fadeTo(VOLUME, FADE_OUT);
      return;
    }
    const buffer = await load();
    if (!buffer || source || !wanted()) return;
    source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain);
    source.start();
    fadeTo(VOLUME, FADE_IN);
  }

  function silence() {
    clearTimeout(suspendTimer);
    const finish = () => {
      if (!active) endSource();
      suspend();
    };
    // A hidden tab can be frozen before a fade ends.
    if (doc.hidden) return finish();
    fadeTo(0, FADE_OUT);
    suspendTimer = setTimeout(finish, FADE_OUT * 1000);
  }

  function sync() {
    if (wanted()) {
      if (ensureContext()) play();
    } else if (ctx) silence();
  }

  doc.addEventListener('visibilitychange', sync);
  // Browsers can refuse to start sound before a tap, so try again on the next one.
  const retry = () => {
    if (ctx && wanted() && ctx.state !== 'running') resume();
  };
  doc.addEventListener('click', retry);
  doc.addEventListener('keydown', retry);

  return {
    /** Call inside a tap: unlocks sound and starts the download. */
    prepare() {
      if (muted || !ensureContext()) return;
      clearTimeout(suspendTimer);
      resume();
      load();
    },
    start() {
      // Reopened before the last fade finished: begin the track again.
      if (!active) endSource();
      active = true;
      paused = false;
      sync();
    },
    stop() {
      active = false;
      sync();
    },
    setPaused(value) {
      if (paused === value) return;
      paused = value;
      sync();
    },
    setMuted(value) {
      muted = value;
      try {
        storage.setItem(MUTED_KEY, value ? '1' : '0');
      } catch {
        // Private browsing: the choice lasts for this visit.
      }
      sync();
    },
    isMuted: () => muted,
  };
}
