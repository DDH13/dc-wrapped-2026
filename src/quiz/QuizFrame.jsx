import { useEffect, useRef } from 'react';
import { PixelLogo } from '../ui/Pixel';
import './quiz.css';

/** The app's phone-sized stage: a fixed top and foot, with the middle scrolling when it has to. */
export function QuizFrame({ label, count, progress, homeLabel, onHome, foot, toast, scrollKey, children }) {
  const body = useRef(null);
  useEffect(() => {
    body.current.scrollTop = 0;
  }, [scrollKey]);
  return (
    <div className="app">
      <main className="stage grid-bg quiz-stage">
        {progress && (
          <div className="quiz-progress" role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={progress.total} aria-valuenow={progress.done}>
            {Array.from({ length: progress.total }, (_, i) => (
              <i key={i} className={i === progress.index ? 'current' : i < progress.done ? 'done' : undefined} />
            ))}
          </div>
        )}
        <div className="slide-meta">
          <button type="button" className="home-btn quiz-home" onClick={onHome} aria-label={homeLabel}><PixelLogo size={20} /></button>
          <span>{label}</span>
          {count && <span className="count">{count}</span>}
        </div>
        <div className="quiz-body" ref={body}>{children}</div>
        {foot && <div className="quiz-foot">{foot}</div>}
        <div role="status">{toast && <div className="toast">{toast}</div>}</div>
      </main>
    </div>
  );
}
