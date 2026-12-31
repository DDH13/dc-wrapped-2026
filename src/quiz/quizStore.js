// What the quiz keeps on this device: the finished result, and the answers of a quiz in progress.
import { personalityTypes, questions } from './quizData.js';

const RESULT_KEY = 'quizResults';
const DRAFT_KEY = 'quizDraft';
const SCORES = ['manner', 'matter', 'method', 'attitude'];

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch {
    return null; // storage is blocked, or the value isn't JSON
  }
}

/** False when the browser won't store it (private mode, or storage is full). */
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function remove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // storage is blocked, so there is nothing to remove
  }
}

/** The saved result, or null when there is none or it can't be shown. */
export function loadResult() {
  const saved = read(RESULT_KEY);
  const code = saved?.personalityCode ?? saved?.personalityType?.code;
  const personalityType = Object.values(personalityTypes).find((type) => type.code === code);
  const scores = saved?.dimensionScores;
  if (!personalityType || !SCORES.every((key) => Number.isFinite(scores?.[key]))) return null;
  return {
    personalityType,
    dimensionScores: Object.fromEntries(SCORES.map((key) => [key, Math.max(0, Math.min(10, scores[key]))])),
    savedAt: saved.savedAt ?? null,
    sentTo: saved.sentTo ?? null, // the email this result was saved under, if it was sent
  };
}

export function storeResult({ personalityType, dimensionScores, savedAt, sentTo = null }) {
  return write(RESULT_KEY, { personalityCode: personalityType.code, dimensionScores, savedAt, sentTo });
}

/** The quiz in progress as {index, answers}, or null. The index never skips an unanswered question. */
export function loadDraft() {
  const draft = read(DRAFT_KEY);
  if (!draft?.answers || typeof draft.answers !== 'object') return null;
  const answers = {};
  for (const { id, options } of questions) {
    if (options.some((option) => option.value === draft.answers[id])) answers[id] = draft.answers[id];
  }
  if (!Object.keys(answers).length) return null;
  const firstOpen = questions.findIndex(({ id }) => answers[id] === undefined);
  const furthest = firstOpen === -1 ? questions.length - 1 : firstOpen;
  const index = Number.isInteger(draft.index) ? Math.max(0, Math.min(draft.index, furthest)) : furthest;
  return { index, answers };
}

export const storeDraft = (draft) => write(DRAFT_KEY, draft);
export const clearDraft = () => remove(DRAFT_KEY);
