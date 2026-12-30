// Turns GET /api/v1/wrapped/judge into the slide list. A slide is dropped when its data is
// missing or too thin to say anything: the median judge sits three rounds.
import { CATEGORIES, DENSE_SLIDE_DURATION, JUDGE_ROUND_MINUTES } from './constants';
import { tournamentShort } from './utils/format';

const MIN_SCORED_SPEECHES = 12; // two ballots' worth of substantive speeches
const MIN_COMPARED_SPEECHES = 12; // speeches other judges also marked
const MIN_VOTES = 5;
const MAX_NOTICES = 9;
const STANDS_OUT = 5; // percentage points above the average judge before the headline says so
const LEANING_THRESHOLD = 0.3; // the tracker's own threshold for naming a speaker type
const STAGE_NAMES = { double_octo: 'double octo', octo: 'octo', quarter: 'quarter', semi: 'semi', final: 'final' };

/** The furthest main-bracket stage they judged. `rounds_judged` lists the earliest stage first. */
function deepestStage(roundsJudged, outRounds) {
  const last = (roundsJudged ?? []).filter((r) => STAGE_NAMES[r.stage] && r.debates > 0).at(-1);
  // rounds_judged also counts seats without a counted ballot; the out-round total does not.
  const count = Math.min(last?.debates ?? 0, outRounds);
  return count > 0 ? { name: STAGE_NAMES[last.stage], count } : null;
}

function listeningTime(rounds) {
  const minutes = rounds * JUDGE_ROUND_MINUTES;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return { rounds, minutes, h, m, text: [h && `${h}h`, m && `${m}m`].filter(Boolean).join(' ') };
}

function tournamentNotices(rows) {
  // Ballots, not debates: debates include seats without a counted ballot, which `total_judged` leaves out.
  const all = (rows ?? [])
    .filter((t) => t.ballots > 0)
    .map((t) => ({ id: t.tournament.id, name: tournamentShort(t.tournament).replace(/\s*['’]?(20)?26$/, ''), rounds: t.ballots }))
    .sort((a, b) => b.rounds - a.rounds);
  if (all.length < 2) return null;
  return {
    top: all[0],
    tied: all.filter((t) => t.rounds === all[0].rounds).length,
    notices: all.slice(0, MAX_NOTICES),
    more: Math.max(0, all.length - MAX_NOTICES),
  };
}

function speakerScores(positions, average) {
  const rows = ['First', 'Second', 'Third'].map((label, i) => {
    const cell = (positions ?? []).find((p) => p.position === i + 1);
    return { label, value: cell?.average ?? null, field: cell?.field_mean ?? null, count: cell?.count ?? 0 };
  });
  if (average.value == null || rows.some((r) => r.value == null)) return null;
  if (rows.reduce((n, r) => n + r.count, 0) < MIN_SCORED_SPEECHES) return null;
  // The scale fits the marks, so a judge who averages 65 still gets a readable chart.
  const marks = rows.flatMap((r) => [r.value, r.field]).filter((v) => v != null);
  return { rows, average: average.value, fieldAverage: average.field_mean, lo: Math.floor(Math.min(...marks)) - 1, hi: Math.ceil(Math.max(...marks)) + 1 };
}

function markingPiles(split) {
  if (!split || split.speeches < MIN_COMPARED_SPEECHES) return null;
  const piles = [
    { key: 'lower', label: 'Lower', n: split.harsh, circuit: split.harsh_rate.field_mean },
    { key: 'par', label: 'On par', n: split.neutral, circuit: split.neutral_rate.field_mean },
    { key: 'higher', label: 'Higher', n: split.lenient, circuit: split.lenient_rate.field_mean },
  ].map((p) => ({ ...p, rate: (100 * p.n) / split.speeches }));
  if (piles.some((p) => p.circuit == null)) return null;
  // Lead with the pile furthest above the average judge's, if one clearly is.
  const furthest = [...piles].sort((a, b) => (b.rate - b.circuit) - (a.rate - a.circuit))[0];
  const standsOut = furthest.rate - furthest.circuit >= STANDS_OUT;
  const biggest = [...piles].sort((a, b) => b.n - a.n)[0];
  return { piles, total: split.speeches, lead: (standsOut ? furthest : biggest).key, line: standsOut ? `Often ${furthest.label.toLowerCase()}.` : 'Close to average.' };
}

function categoryLeaning(categories) {
  const byKey = Object.fromEntries((categories?.categories ?? []).map((c) => [c.category, c]));
  // The tracker only fills `tilt` once there are enough speeches to compare.
  if (CATEGORIES.some((c) => byKey[c.key]?.tilt == null)) return null;
  const rows = CATEGORIES.map((c) => ({ key: c.key, label: c.label, value: byKey[c.key].tilt }));
  const top = [...rows].sort((a, b) => b.value - a.value)[0];
  return { rows, speeches: categories.tilt_speeches, lead: top.value >= LEANING_THRESHOLD ? top.key : null, stamp: top.value >= LEANING_THRESHOLD ? `${top.label} first` : 'No favourites' };
}

function benchVotes(decisions) {
  const prop = decisions?.prop_votes ?? 0;
  const opp = decisions?.opp_votes ?? 0;
  return prop + opp >= MIN_VOTES ? { prop, opp } : null;
}

export function mapJudgeToWrapped(payload) {
  const { page, stats } = payload;
  const firstName = payload.first_name || page.judge.name.split(' ')[0];
  const total = stats.total_judged;
  const average = { value: stats.average_substantive ?? page.summary.average.value, field_mean: page.summary.average.field_mean };
  // Only a top-quarter rank is worth announcing.
  const rank = stats.activity_rank && stats.activity_rank <= stats.judges_total / 4 ? stats.activity_rank : null;
  const time = listeningTime(total);
  const notices = tournamentNotices(page.tournaments);
  const scores = speakerScores(page.positions, average);
  const marking = markingPiles(page.summary.marking_split);
  const leaning = categoryLeaning(page.categories);
  const votes = benchVotes(page.decisions);

  const card = {
    name: page.judge.name,
    firstName,
    rounds: total,
    listening: time.text,
    tournaments: stats.tournaments_judged,
    rank,
    judges: stats.judges_total,
    average: average.value,
    stamp: leaning?.lead ? leaning.stamp : 'On the panel',
  };

  const slides = [];
  const add = (type, label, data, extra = {}) => slides.push({ id: `${type}-${slides.length}`, type, label, data, ...extra });

  add('judge-welcome', 'Welcome', { firstName, rounds: total, tournaments: stats.tournaments_judged });
  if (total > 0) {
    add('judge-rounds', 'On the bench', {
      total,
      prelims: stats.prelims_judged,
      outRounds: stats.elims_judged,
      deepest: deepestStage(page.rounds_judged, stats.elims_judged),
      rank,
      judges: stats.judges_total,
    });
    add('judge-hours', 'Listening time', time);
  }
  if (notices) add('judge-tournaments', 'Noticeboard', notices);
  if (scores) add('judge-scores', 'Your average mark', scores);
  if (marking) add('judge-marking', 'How you mark', marking, { duration: DENSE_SLIDE_DURATION });
  if (leaning) add('judge-leaning', 'What you reward', leaning, { duration: DENSE_SLIDE_DURATION });
  if (votes) add('judge-votes', 'Two benches', votes);
  add('judge-card', 'Your card', card, { hold: true });
  add('closing', 'That’s a wrap', { firstName, judge: true }, { hold: true });

  return { role: 'judge', userName: firstName, card, slides };
}
