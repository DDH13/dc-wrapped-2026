import { useState } from 'react';
import { personalityTypes } from './quiz/quizData';
import { QuizFrame } from './quiz/QuizFrame';
import { Dialog } from './ui/Dialog';
import { PixelPersona } from './ui/PixelPersona';

export function PersonalitiesGallery({ backLabel, onBack }) {
  const [open, setOpen] = useState(null);
  return (
    <QuizFrame
      label="Speaker types"
      onHome={onBack}
      homeLabel={backLabel}
      foot={<button type="button" className="ghost quiz-wide" onClick={onBack}><span><span className="px" aria-hidden="true">◂</span> {backLabel}</span></button>}
    >
      <h1 className="headline">All 16 speaker types</h1>
      <ul className="quiz-gallery">
        {Object.values(personalityTypes).map((type) => (
          <li key={type.id}>
            <button type="button" aria-haspopup="dialog" onClick={() => setOpen(type)}>
              <PixelPersona id={type.id} />
              <strong className="px">{type.name.replace('The ', '')}</strong>
              <span>{type.code}</span>
            </button>
          </li>
        ))}
      </ul>
      {open && (
        <Dialog labelledBy="type-title" onClose={() => setOpen(null)}>
          <div className="quiz-portrait"><PixelPersona id={open.id} /></div>
          <h2 className="headline" id="type-title">{open.name}</h2>
          <p className="quiz-code px">{open.code}</p>
          <p className="body">{open.description}</p>
          <button type="button" className="cta center" onClick={() => setOpen(null)}>Close</button>
        </Dialog>
      )}
    </QuizFrame>
  );
}
