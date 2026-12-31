// The music for both stories. Its source and licence are in src/assets/music/CREDITS.md.
import track from './assets/music/story.m4a';
import { createMusic } from './music';

const storage = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
};

export const music = createMusic({
  track,
  createContext: () => new (window.AudioContext ?? window.webkitAudioContext)(),
  fetchTrack: async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Track failed to load: ${response.status}`);
    return response.arrayBuffer();
  },
  storage,
  doc: document,
});
