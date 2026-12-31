// The music for each story. Sources and licences are in src/assets/music/CREDITS.md.
import debater from './assets/music/debater.m4a';
import judge from './assets/music/judge.m4a';
import { createMusic } from './music';

const storage = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
};

export const music = createMusic({
  tracks: { debater, judge },
  createContext: () => new (window.AudioContext ?? window.webkitAudioContext)(),
  fetchTrack: async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Track failed to load: ${response.status}`);
    return response.arrayBuffer();
  },
  storage,
  doc: document,
});
