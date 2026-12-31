import assert from 'node:assert/strict';
import { test } from 'node:test';
import { questions } from './quizData.js';

test('every agree/disagree scale runs in one direction', () => {
  for (const { id, type, dimension, options } of questions.filter((q) => q.type === 'likert')) {
    const scores = options.map((option) => option.scores[dimension]);
    const steps = scores.slice(1).map((score, i) => Math.sign(score - scores[i]));
    assert.ok(steps.every((step) => step === steps[0] && step !== 0), `${id} (${type}): ${scores}`);
  }
});
