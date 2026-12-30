// Figures: one real 2026 judge, from debate-tracker-v2's own builders run on a copy of its local
// database (computed 13 Aug 2026). The name is the fictional one from src/dev/sample-judge.json.
// "supplied" = in GET /api/v1/wrapped/judge today. "derived" = needs sign-off, see NOTES.md.
// The average judge's rates (%), the same for everyone. supplied: summary.marking_split.*_rate.field_mean
export const circuitMarks = { lower: 37.7967, par: 24.2646, higher: 37.9388 };

const featured = {
  name: 'Nethmi Fernando',
  rounds: { total: 28, prelims: 20, outRounds: 8, tournaments: 6, rank: 3, judges: 216 }, // supplied: stats.*
  marks: { lower: 24, par: 36, higher: 22 }, // supplied: summary.marking_split harsh, neutral, lenient
  leaning: { // supplied: page.categories.categories[].tilt, tilt_speeches
    speeches: 82,
    rows: [
      { key: 'content', label: 'Content', value: 1.3932 },
      { key: 'style', label: 'Style', value: -2.2373 },
      { key: 'strategy', label: 'Strategy', value: 0.8441 },
    ],
  },
  // derived: |prop total - opp total| on each ballot this judge scored
  margins: [2, 2, 2, 2, 2.5, 3, 3, 3.5, 4, 5, 7, 7, 8, 8, 8, 8.5, 9, 10, 15, 16],
};

// Two more real judges, to test the ends of the range: ?case=busiest and ?case=quiet.
const busiest = {
  name: 'Nethmi Fernando',
  rounds: { total: 42, prelims: 26, outRounds: 16, tournaments: 7, rank: 1, judges: 216 },
  marks: { lower: 43, par: 27, higher: 25 },
  leaning: { speeches: 95, rows: [
    { key: 'content', label: 'Content', value: -0.2541 },
    { key: 'style', label: 'Style', value: 0.3558 },
    { key: 'strategy', label: 'Strategy', value: -0.1017 },
  ] },
  margins: [0.5, 0.5, 0.5, 0.5, 1.5, 1.5, 1.5, 2, 2.5, 2.5, 3, 3, 4, 5, 5, 6.5, 6.5, 7, 7, 7.5, 7.5, 10, 10, 11, 15, 16],
};
const quiet = {
  name: 'Nethmi Fernando',
  rounds: { total: 3, prelims: 3, outRounds: 0, tournaments: 3, rank: 88, judges: 216 },
  marks: { lower: 4, par: 1, higher: 9 },
  leaning: null, // under the tracker's 20 speech minimum
  margins: [0.5, 0.5, 22.5],
};
export const judge = { busiest, quiet }[new URLSearchParams(window.location.search).get('case')] ?? featured;

export const MINUTES_PER_ROUND = 6 * 7 + 2 * 4; // SUBSTANTIVE_MINUTES and REPLY_MINUTES in src/constants.js
export const STANDS_OUT = 5; // percentage points above the average judge before the headline says so
export const LEANING_THRESHOLD = 0.3; // the tracker's TYPE_THRESHOLD for speaker types

/** The category a judge marks up most, or null when nothing clears the threshold. */
export function leaningOf({ rows }) {
  const top = [...rows].sort((a, b) => b.value - a.value)[0];
  return top.value >= LEANING_THRESHOLD ? top : null;
}

export function listening(rounds) {
  const minutes = rounds * MINUTES_PER_ROUND;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return { minutes, h, m, text: [h && `${h}h`, m && `${m}m`].filter(Boolean).join(' ') };
}

/** 24 blocks on a circle, snapped to a 4px grid. Block 0 is just past twelve o'clock. */
export const ringBlocks = Array.from({ length: 24 }, (_, i) => {
  const a = ((i + 0.5) / 24) * 2 * Math.PI;
  const snap = (v) => Math.round(v / 2) * 2;
  return { x: snap(130 + Math.sin(a) * 112 - 11), y: snap(130 - Math.cos(a) * 112 - 11) };
});
