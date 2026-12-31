import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { personalityTypes, questions } from './quizData.js';
import { clearDraft, loadDraft, loadResult, storeDraft, storeResult } from './quizStore.js';

const dimensionScores = { manner: 7, matter: 4, method: 5, attitude: 9.5 };
let store;

beforeEach(() => {
  store = new Map();
  globalThis.localStorage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
    removeItem: (key) => store.delete(key),
  };
});

test('a stored result reads back', () => {
  assert.equal(storeResult({ personalityType: personalityTypes.hunter, dimensionScores, savedAt: 'now' }), true);
  assert.deepEqual(loadResult(), { personalityType: personalityTypes.hunter, dimensionScores, savedAt: 'now', sentTo: null });
});

test('a result saved in the old shape still opens', () => {
  store.set('quizResults', JSON.stringify({ identifier: 'a@b.lk', type: 'debater', personalityType: { code: 'TMRD' }, dimensionScores }));
  assert.equal(loadResult().personalityType.id, 'fortress');
});

test('a result that cannot be shown counts as none', () => {
  for (const bad of ['{', '{}', '[]', '"x"', '5', '{"personalityCode":"TMRD"}', '{"personalityCode":"XXXX","dimensionScores":{"manner":1,"matter":1,"method":1,"attitude":1}}']) {
    store.set('quizResults', bad);
    assert.equal(loadResult(), null, bad);
  }
});

test('blocked storage is reported, not thrown', () => {
  const blocked = () => { throw new Error('blocked'); };
  globalThis.localStorage = { getItem: blocked, setItem: blocked, removeItem: blocked };
  assert.equal(storeResult({ personalityType: personalityTypes.hunter, dimensionScores }), false);
  assert.equal(loadResult(), null);
  assert.equal(loadDraft(), null);
  clearDraft();
});

test('a draft resumes where it stopped', () => {
  const answers = { [questions[0].id]: 2, [questions[1].id]: 5 };
  storeDraft({ index: 1, answers });
  assert.deepEqual(loadDraft(), { index: 1, answers });
  clearDraft();
  assert.equal(loadDraft(), null);
});

test('a draft drops unknown answers and never skips an open question', () => {
  storeDraft({ index: 30, answers: { [questions[0].id]: 3, [questions[1].id]: 99, gone: 1 } });
  assert.deepEqual(loadDraft(), { index: 1, answers: { [questions[0].id]: 3 } });
  storeDraft({ index: 4, answers: {} });
  assert.equal(loadDraft(), null);
});
