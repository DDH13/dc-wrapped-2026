import { useEffect, useRef, useState } from 'react';
import { QuizFrame } from './QuizFrame';

const ADVANCE_DELAY = 280; // ms: long enough to see the answer land

/** One question. Choosing an answer moves on by itself, except on the last one. */
export function QuizQuestion({ question, index, total, done, answer, onAnswer, onBack, onNext, onHome, homeLabel }) {
  const [advancing, setAdvancing] = useState(false);
  const heading = useRef(null);
  const next = useRef(onNext);
  const last = index === total - 1;

  useEffect(() => {
    next.current = onNext;
  });

  // Each question mounts fresh, so keyboard and screen reader users start at its text.
  useEffect(() => {
    heading.current.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!advancing) return undefined;
    const timer = setTimeout(() => next.current(), ADVANCE_DELAY);
    return () => clearTimeout(timer);
  }, [advancing, answer]);

  const choose = (value) => {
    onAnswer(value);
    if (!last) setAdvancing(true);
  };

  return (
    <QuizFrame
      label="Personality quiz"
      count={`${String(index + 1).padStart(2, '0')} / ${total}`}
      progress={{ index, done, total }}
      onHome={onHome}
      homeLabel={`${homeLabel}. Your answers are kept.`}
      scrollKey={question.id}
      foot={
        <div className="quiz-nav">
          <button type="button" className="nav-btn text" onClick={onBack}>◂ Back</button>
          {answer === undefined
            ? <span className="hint">Pick an answer</span>
            : <button type="button" className="cta" onClick={onNext}><span>{last ? 'See my result' : 'Next'}</span><span className="px" aria-hidden="true">▸</span></button>}
        </div>
      }
    >
      <h1 className="quiz-question" id="quiz-question" ref={heading} tabIndex={-1}>
        <span className="sr-only">Question {index + 1} of {total}. </span>{question.text}
      </h1>
      <div className="quiz-options" role="group" aria-labelledby="quiz-question">
        {question.options.map(({ value, label }) => (
          <button key={value} type="button" className="quiz-option" aria-pressed={answer === value} onClick={() => choose(value)}>
            <i aria-hidden="true" />{label}
          </button>
        ))}
      </div>
    </QuizFrame>
  );
}
