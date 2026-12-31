# Background Music Implementation Plan

**Goal:** Play a looping track under the debater and judge stories.
**Spec:** `docs/superpowers/specs/2026-12-31-background-music-design.md`
**Architecture:** `src/music.js` holds a framework-free player with injected browser dependencies.
`src/tracks.js` connects it to the audio files. The slideshow tells it when to start, pause and stop.
Web Audio, not `<audio>`: iOS ignores volume changes on `<audio>`, so it can't fade there.
**Tech stack:** React 19, Web Audio, Node's built-in test runner (no new dependencies).

## Review focus

- Tapping through slides must not dip the music: a press only pauses it after 250 ms.
- Leaving while the track is still loading must not start it later.
- Someone who turned music off must not download the track.
- Storage, network or audio being unavailable must leave a silent, working story.
- A blocked start (sample links) recovers on the next tap.

## Tasks

- [x] **1. Player.** `createMusic({ tracks, createContext, fetchTrack, storage, doc })` returns
  `prepare(role)`, `start(role)`, `stop()`, `setPaused(bool)`, `setMuted(bool)`, `isMuted()`.
  Tests in `src/music.test.js`; `npm test`.
- [x] **2. Wiring.** Prepare in the email submit, start and stop with the slideshow, pause on Pause or a
  long press, sound button in the slide header.
- [x] **3. Tracks.** Add the chosen files to `src/assets/music/` with source and licence notes.
- [x] **4. Verify.** Tests, lint, build, and a browser run of both stories.
