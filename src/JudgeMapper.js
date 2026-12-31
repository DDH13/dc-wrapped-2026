// Turns GET /api/v1/wrapped/judge into the slide list. A slide is dropped when its data is
// missing or too thin to say anything: the median judge sits three rounds.
import { CATEGORIES, DENSE_SLIDE_DURATION, JUDGE_ROUND_MINUTES } from './constants';
import { tournamentShort } from './utils/format';

const MIN_SCORED_SPEECHES = 12; // two ballots' worth of substantive speeches
const MIN_VOTES = 5;
const MAX_NOTICES = 9;
const LEANING_THRESHOLD = 0.3; // the tracker's own threshold for naming a speaker type
const STAGE_NAMES = { double_octo: 'double octo', octo: 'octo', quarter: 'quarter', semi: 'semi', final: 'final' };
const JUDGE_TEASERS = {
  'judge-activity': { setup: 'Nobody forced you to do this.', line: 'So where did you rank?' },
  'judge-scores': { setup: 'You spent all year scoring speeches.', line: 'Time to score your scoring.' },
  'judge-magnitude': { setup: 'You handed in the ballot.', line: 'How did your scores compare?' },
  'judge-leaning': { setup: 'A good speech can win you over.', line: 'What drove your scores?' },
  'judge-votes': { setup: 'Prop has a theory. So does Opp.', line: 'Where did your votes go?' },
};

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

function categoryLeaning(categories) {
  const byKey = Object.fromEntries((categories?.categories ?? []).map((c) => [c.category, c]));
  // The tracker only fills `tilt` once there are enough speeches to compare.
  if (CATEGORIES.some((c) => byKey[c.key]?.tilt == null)) return null;
  const rows = CATEGORIES.map((c) => ({ key: c.key, label: c.label, value: byKey[c.key].tilt }));
  const top = [...rows].sort((a, b) => b.value - a.value)[0];
  return { rows, speeches: categories.tilt_speeches, lead: top.value >= LEANING_THRESHOLD ? top.key : null, stamp: top.value >= LEANING_THRESHOLD ? `${top.label} first` : 'No favourites' };
}

// Reuse the previous judge story's 12-speech floor and clear 1.5x tilt.
// A balanced split is neutral; sparse comparisons receive no label.
function markingBadge(split) {
  if (!split || split.speeches < 12) return null;
  const { harsh, neutral, lenient } = split;
  if (![harsh, neutral, lenient].every(Number.isFinite) || harsh + neutral + lenient <= 0) return null;
  if (harsh > neutral && harsh >= lenient * 1.5) return 'harsh';
  if (lenient > neutral && lenient >= harsh * 1.5) return 'lenient';
  return 'neutral';
}

function benchVotes(decisions) {
  const prop = decisions?.prop_votes ?? 0;
  const opp = decisions?.opp_votes ?? 0;
  return prop + opp >= MIN_VOTES ? { prop, opp } : null;
}

function dissentFacts(decisions, rate) {
  const { minority, with_majority: majority } = decisions ?? {};
  const hasCounts = [minority, majority].every(count => Number.isInteger(count) && count >= 0) && minority + majority > 0;
  const total = hasCounts ? minority + majority : null;
  const countRate = total ? 100 * minority / total : null;
  const percent = Number.isFinite(rate) && rate >= 0 && rate <= 100 ? rate : countRate;
  if (percent == null) return null;
  const countsMatch = countRate != null && Math.round(countRate * 10) === Math.round(percent * 10);
  return { percent, minority: countsMatch ? minority : null, total: countsMatch ? total : null };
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
  const leaning = categoryLeaning(page.categories);
  const votes = benchVotes(page.decisions);
  const dissent = dissentFacts(page.decisions, page.summary.dissent_rate?.value);

  const card = {
    name: page.judge.name,
    firstName,
    rounds: total,
    listening: time.text,
    tournaments: stats.tournaments_judged,
    rank,
    judges: stats.judges_total,
    average: average.value,
    skillFan: leaning?.lead ? leaning.rows.find(row => row.key === leaning.lead).label : null,
    markingBadge: markingBadge(page.summary.marking_split),
  };

  const slides = [];
  const add = (type, label, data, extra = {}) => {
    const teaser = JUDGE_TEASERS[type];
    // One teaser leads into the pair of marking slides, even when only one is available.
    if (teaser && slides.at(-1)?.type !== type) {
      slides.push({ id: `teaser-${type}`, type: 'judge-teaser', label: 'Up next', data: teaser, duration: 4000 });
    }
    slides.push({ id: `${type}-${slides.length}`, type, label, data, ...extra });
  };

  add('judge-welcome', 'Welcome', { firstName, rounds: total, tournaments: stats.tournaments_judged });
  if (total > 0) {
    add('judge-rounds', 'Rounds judged', {
      total,
      prelims: stats.prelims_judged,
      outRounds: stats.elims_judged,
      tournaments: stats.tournaments_judged,
      chaired: page.summary?.chaired ?? 0,
      deepest: deepestStage(page.rounds_judged, stats.elims_judged),
      rank,
      judges: stats.judges_total,
    });
    add('judge-hours', 'Listening time', time);
    const validRank = value => Number.isInteger(value) && value > 0 ? value : null;
    // A judge without a stats profile (a trainee, say) has a total but no prelim and out-round counts.
    if (stats.prelims_judged + stats.elims_judged > 0) {
      add('judge-activity-ranks', 'Activity by round', {
        prelimRank: validRank(stats.prelims_activity_rank),
        outRoundRank: validRank(stats.breaks_activity_rank),
        prelimAverage: stats.prelims_average ?? null,
        outRoundAverage: stats.breaks_average ?? null,
        prelims: stats.prelims_judged,
        outRounds: stats.elims_judged,
      });
    }
    if (validRank(stats.activity_rank) && stats.judges_total > 0) {
      add('judge-activity', 'Activity', { rank: stats.activity_rank, judges: stats.judges_total, percentile: stats.activity_percentile });
    }
  }
  if (notices) add('judge-tournaments', 'Noticeboard', notices);
  if (scores) add('judge-scores', 'Your average score', scores);
  const markingSplit = page.summary.marking_split;
  for (const [kind, metric, count] of [
    ['harsh', page.summary.harshness, stats.harshness_count],
    ['lenient', page.summary.leniency, stats.leniency_count],
  ]) {
    if (count > 0 && Number.isFinite(metric?.value)) {
      const validTotal = total => Number.isInteger(total) && total >= count;
      const considered = validTotal(stats.speeches_considered) ? stats.speeches_considered
        : markingSplit?.[kind] === count && validTotal(markingSplit.speeches) ? markingSplit.speeches
          : null;
      add('judge-magnitude', kind === 'harsh' ? 'The red pen' : 'Feeling generous', {
        kind, value: metric.value, count, considered,
      });
    }
  }
  if (Number.isFinite(page.summary.sentiment?.value)) {
    add('judge-sentiment', 'Your judging DNA', {
      value: page.summary.sentiment.value,
      field: page.summary.sentiment.field_mean ?? null,
    });
  }
  if (leaning) add('judge-leaning', 'What you reward', leaning, { duration: DENSE_SLIDE_DURATION });
  if (votes) add('judge-votes', 'Two benches', votes);
  if (dissent) add('judge-dissent', 'Dissenting votes', dissent);
  add('judge-card', 'Your card', card, { hold: true });
  add('closing', 'That’s a wrap', { firstName, judge: true }, { hold: true });

  return { role: 'judge', userName: firstName, card, slides };
}
