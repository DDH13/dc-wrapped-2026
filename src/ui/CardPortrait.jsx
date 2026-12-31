import './cardPortrait.css';

export function CardPortrait({ index, role = 'debater' }) {
  return <span className="card-portrait-art" data-role={role} role="img"
    aria-label={role === 'judge' ? 'Illustrated adjudicator portrait' : 'Illustrated school debater portrait'}
    style={{ backgroundPosition: `${(index % 3) * 50}% ${Math.floor(index / 3) * 100}%` }} />;
}
