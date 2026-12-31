import { useState } from 'react';
import { quizSavingEnabled } from '../api';
import { calculatePersonality, questions } from './quizData';
import { clearDraft, loadDraft, loadResult, storeDraft, storeResult } from './quizStore';
import { QuizIntro } from './QuizIntro';
import { QuizQuestion } from './QuizQuestion';
import { QuizResult } from './QuizResult';

/** `email` and `role` are set for someone who came from their Wrapped. */
export function QuizContainer({ email, userType: role, onReturnToWrapped, onReturnToHome, onViewPersonalities }) {
  const [draft, setDraft] = useState(loadDraft);
  const [result, setResult] = useState(loadResult);
  // A quiz in progress opens on the intro, which offers to carry on.
  const [screen, setScreen] = useState(() => (!loadDraft() && loadResult() ? 'result' : 'intro'));
  const [justFinished, setJustFinished] = useState(false);

  const exit = {
    onHome: onReturnToWrapped ?? onReturnToHome,
    homeLabel: onReturnToWrapped ? 'Back to my Wrapped' : 'Back to the start',
  };

  const updateDraft = (next) => {
    setDraft(next);
    storeDraft(next);
  };

  const start = () => {
    clearDraft();
    setDraft({ index: 0, answers: {} });
    setScreen('question');
  };

  const finish = () => {
    const { personalityType, dimensionScores } = calculatePersonality(draft.answers);
    const next = { personalityType, dimensionScores, savedAt: new Date().toISOString(), sentTo: null };
    // On this device first, so a failed upload can't lose it.
    const stored = storeResult(next);
    if (stored) clearDraft();
    setDraft(null);
    setResult({ ...next, stored });
    setJustFinished(true);
    setScreen('result');
  };

  if (screen === 'question') {
    const question = questions[draft.index];
    const goTo = (index) => updateDraft({ ...draft, index });
    return (
      <QuizQuestion
        key={question.id}
        question={question}
        index={draft.index}
        total={questions.length}
        done={Object.keys(draft.answers).length}
        answer={draft.answers[question.id]}
        onAnswer={(value) => updateDraft({ ...draft, answers: { ...draft.answers, [question.id]: value } })}
        onBack={() => (draft.index ? goTo(draft.index - 1) : setScreen('intro'))}
        onNext={() => (draft.index === questions.length - 1 ? finish() : goTo(draft.index + 1))}
        {...exit}
      />
    );
  }

  if (screen === 'result' && result) {
    return (
      <QuizResult
        result={result}
        email={email}
        role={role}
        sendNow={justFinished}
        onSent={(sentTo) => {
          // Skip it if a newer result was saved while this one was on its way.
          if (loadResult()?.savedAt === result.savedAt) storeResult({ ...result, sentTo });
          setResult((current) => (current.savedAt === result.savedAt ? { ...current, sentTo } : current));
        }}
        onRetake={() => {
          setJustFinished(false);
          setScreen('intro');
        }}
        onViewPersonalities={onViewPersonalities}
        {...exit}
      />
    );
  }

  return (
    <QuizIntro
      total={questions.length}
      resumeAt={draft && Object.keys(draft.answers).length ? draft.index + 1 : null}
      onResume={() => setScreen('question')}
      onStart={start}
      savesOnline={quizSavingEnabled && Boolean(email)}
      onViewResult={result ? () => setScreen('result') : null}
      {...exit}
    />
  );
}
