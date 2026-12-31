# Background music for the debater and judge wrapped

Status: approved 2026-12-31.

## Intent

Play music under the debater and judge stories so they feel more like Spotify Wrapped.
(The reason is our reading; Dineth asked for the music and approved the behaviour below.)

## Behaviour

- One looping, upbeat chiptune for both stories, picked by Dineth from a shortlist of CC0 tracks.
  (Judges first had their own calmer track; Dineth dropped it.)
- Music fades in quietly on the first slide and runs across slides without restarting.
- A sound on/off button sits at the top of every slide. The choice is remembered on the device.
- Music pauses when someone presses Pause, holds a slide, or switches tabs. It keeps playing while a
  chart is being inspected, and on the last slide.
- It fades out on leaving for the home page, quiz or gallery.
- The track loads only once someone looks up their wrapped.
- If the track fails to load or the browser blocks it, the story plays silently.

## Constraints

- Browsers block sound until a tap, so playback is readied inside the email lookup tap.
- The site is public: every track needs a licence that allows this use. Record its source and licence.
- Aim for 1-2 MB per track.

## Non-goals

Music on the landing page, quiz or gallery; per-slide sound effects; a volume slider.

## Approaches

1. **CC0 chiptune files (picked).** Properly produced and suits the pixel-arcade look; costs a download.
2. Tune generated in code. Almost no download or licensing, but simpler, and quality can't be checked by ear
   while building.
3. A track Dineth already has. Works only with the rights to it.

## Left to the builder

Audio API, fade lengths, volume, button icon, file names.
