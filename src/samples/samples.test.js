import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (name) => JSON.parse(readFileSync(new URL(`./${name}.json`, import.meta.url)));
const mean = (values) => values.reduce((a, b) => a + b, 0) / values.length;

test('the sample debater adds up and sits slightly above average', () => {
  const { page, stats, eligibility } = read('debater');
  const { summary } = page;
  const prelims = page.speeches.filter((s) => !s.round.is_elimination);
  assert.equal(page.debater.name, 'Buwaneka');
  assert.equal(eligibility.eligible, true);
  assert.equal(stats.total_rounds, page.speeches.length);
  assert.equal(stats.prelims_debated, prelims.length);
  assert.equal(summary.prelim.wins, prelims.filter((s) => s.won).length);
  assert.ok(Math.abs(mean(prelims.map((s) => s.score)) - summary.average.value) < 0.06);
  for (const s of page.speeches) assert.equal(s.content + s.style + s.strategy, s.score);
  for (const m of [summary.average, summary.prelim_win_rate, ...Object.values(page.categories.averages)]) {
    assert.ok(m.percentile > 50 && m.percentile < 70);
  }
});

test('the sample judge adds up and sits slightly above average', () => {
  const { page, stats } = read('judge');
  const sum = (key) => page.tournaments.reduce((n, t) => n + t[key], 0);
  const { decisions, summary } = page;
  assert.equal(page.judge.name, 'Dinendra');
  assert.equal(sum('ballots'), stats.total_judged);
  assert.equal(sum('chaired'), summary.chaired);
  assert.equal(sum('dissents'), decisions.minority);
  assert.equal(decisions.prop_votes + decisions.opp_votes, stats.total_judged);
  assert.equal(stats.harshness_count + stats.neutral_count + stats.leniency_count, stats.speeches_considered);
  assert.ok(stats.activity_percentile > 50 && stats.activity_percentile < 70);
});
