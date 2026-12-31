import { PixelPersona } from '../ui/PixelPersona';
import { QuizFrame } from './QuizFrame';

const Arrow = () => <span className="px" aria-hidden="true">▸</span>;

export function QuizIntro({ total, resumeAt, onResume, onStart, onViewResult, savesOnline, onHome, homeLabel }) {
  return (
    <QuizFrame
      label="Personality quiz"
      onHome={onHome}
      homeLabel={homeLabel}
      foot={
        <div className="quiz-stack">
          {resumeAt && <button type="button" className="cta" onClick={onResume}><span>Continue from question {resumeAt}</span><Arrow /></button>}
          <button type="button" className={resumeAt ? 'ghost' : 'cta'} onClick={onStart}><span>{resumeAt ? 'Start over' : 'Start the quiz'}</span><Arrow /></button>
          {onViewResult && <button type="button" className="link-btn" onClick={onViewResult}>See my last result</button>}
        </div>
      }
    >
      <div className="quiz-lineup" aria-hidden="true">
        {['visionary', 'disruptor', 'innovator'].map((id) => <PixelPersona key={id} id={id} />)}
      </div>
      <h1 className="headline">What kind of speaker are you?</h1>
      <p className="body quiz-gap">Visionary, Disruptor, Innovator, or one of 13 others. {total} questions, about 10 minutes, open to every debater and judge.</p>
      <p className="body quiz-gap">There are no wrong answers. Go with your gut, and try not to live in “Neutral”.</p>
      <p className="hint quiz-gap">
        {onViewResult ? 'Your last result stays until you finish a new one.' : 'You can stop and pick up where you left off on this device.'}
      </p>
      {savesOnline && <p className="hint quiz-gap">We’ll save your type under the email you signed in with. Others with the same type can see your name.</p>}
    </QuizFrame>
  );
}
