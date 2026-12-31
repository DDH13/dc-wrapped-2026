import { HASHTAG, ORG_NAME, SEASON } from '../constants';
import { PixelLogo } from './Pixel';

// The logo takes the header's colour: html-to-image drops theme rules on parts inside an svg.
/** The frame of a shareable card. `role` is the word after the Council's name in the footer. */
export function CardShell({ cardRef, role, children }) {
  return (
    <div ref={cardRef} className="card">
      <div className="card-head">
        <span className="px">DC Wrapped {SEASON}</span>
        <PixelLogo size={30} circle="currentColor" slash="var(--red)" />
      </div>
      {children}
      <div className="card-foot"><span>{ORG_NAME} · {role}</span><span>{HASHTAG}</span></div>
    </div>
  );
}
