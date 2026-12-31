import { useEffect, useRef, useState } from 'react';
import { NotFoundError, quizSavingEnabled, RateLimitError, saveQuizResult } from '../api';
import { SEASON } from '../constants';
import { CardShell } from '../ui/CardShell';
import { PixelPersona } from '../ui/PixelPersona';
import { useShare } from '../utils/useShare';
import { PersonalityMatches } from './PersonalityMatches';
import { getDimensionEndLabels, getDimensionLabel } from './quizData';
import { QuizFrame } from './QuizFrame';
import { SaveByEmail } from './SaveByEmail';

const DIMENSIONS = ['manner', 'matter', 'method', 'attitude']; // the order of the letters in a type's code

export function QuizResult({ result, email, role, sendNow, onSent, onRetake, onViewPersonalities, onHome, homeLabel }) {
  const { personalityType: type, dimensionScores, sentTo } = result;
  const [toast, setToast] = useState(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [showMatches, setShowMatches] = useState(false);
  const share = useShare(`dc-wrapped-${SEASON}-${type.id}.png`, setToast);
  const title = useRef(null);

  useEffect(() => {
    title.current.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const send = async (address, as) => {
    setSending(true);
    setError('');
    try {
      await saveQuizResult(address, as, type.code);
      onSent(address);
    } catch (err) {
      console.error(err);
      setError(err instanceof NotFoundError ? `We couldn’t find a ${as} registered as ${address}.`
        : err instanceof RateLimitError ? 'That’s a lot of saves in a short time. Wait a few minutes, then try again.'
        : 'We couldn’t save your result online. Check your connection and try again.');
    } finally {
      setSending(false);
    }
  };

  // Someone who came from their Wrapped has given their email already, so a new result goes up once.
  const sent = useRef(false);
  useEffect(() => {
    if (!quizSavingEnabled || !sendNow || !email || sent.current) return;
    sent.current = true;
    send(email, role);
  });

  return (
    <QuizFrame label="Your speaker type" onHome={onHome} homeLabel={homeLabel} toast={toast}>
      <div className="quiz-card pop">
        <CardShell cardRef={share.ref} role="Quiz">
          <div className="quiz-card-body">
            <div className="quiz-portrait"><PixelPersona id={type.id} /></div>
            <h1 className="card-name" ref={title} tabIndex={-1}>{type.name}</h1>
            <p className="quiz-code px">{type.code}</p>
            <p className="quiz-description">{type.description.replace(/^.*?\. /, '')}</p>
            <div className="quiz-traits">
              {DIMENSIONS.map((key, i) => <Trait key={key} dimension={key} score={dimensionScores[key]} high={'FCAO'[i] === type.code[i]} />)}
            </div>
          </div>
        </CardShell>
      </div>

      <div className="card-actions quiz-gap">
        <button type="button" className="cta center" disabled={share.busy} onClick={() => share.run('share')}>Share card</button>
        <button type="button" className="ghost center" disabled={share.busy} onClick={() => share.run('save')}>Save image</button>
      </div>

      <div className="quiz-gap">
        {result.stored === false
          ? <p className="form-error">Your browser wouldn’t keep this result. Save the image so you don’t lose it.</p>
          : !quizSavingEnabled && <p className="hint quiz-note">Saved on this device.</p>}
        {quizSavingEnabled && (sentTo
          ? <p className="hint quiz-note" role="status">Saved for {sentTo}. Others with your type can see your name.</p>
          : <SaveByEmail email={email} role={role} sending={sending} error={error} onSend={send} />)}
      </div>

      <div className="quiz-stack quiz-gap">
        {quizSavingEnabled && sentTo && <button type="button" className="ghost" onClick={() => setShowMatches(true)}>Who else got this type <span className="px" aria-hidden="true">▸</span></button>}
        <button type="button" className="ghost" onClick={onViewPersonalities}>All 16 speaker types <span className="px" aria-hidden="true">▸</span></button>
        <div className="card-links">
          <button type="button" className="link-btn" onClick={onRetake}>Retake the quiz</button>
          <button type="button" className="link-btn" onClick={onHome}>{homeLabel}</button>
        </div>
      </div>

      {showMatches && <PersonalityMatches type={type} onClose={() => setShowMatches(false)} />}
    </QuizFrame>
  );
}

/** Two ends of one trait. `high` is the side the type's code uses, so a 50/50 agrees with the letter. */
function Trait({ dimension, score, high }) {
  const { left, right } = getDimensionEndLabels(dimension);
  const highPct = Math.round(score * 10);
  const pct = high ? highPct : 100 - highPct;
  return (
    <div className="quiz-trait" data-side={high ? 'right' : 'left'}>
      <span className="sr-only">{getDimensionLabel(dimension)}: {pct}% {high ? right : left}</span>
      <div aria-hidden="true">
        <span>{left}</span><b>{pct}%</b><span>{right}</span>
      </div>
      <div className="quiz-meter" aria-hidden="true"><i style={{ width: `${Math.round(pct / 5) * 5}%` }} /></div>
    </div>
  );
}
