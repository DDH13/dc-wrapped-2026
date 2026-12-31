import './cardPortrait.css';

export function CardPortrait({ index, role = 'debater', decorative = false }) {
  return <span className="card-portrait-art" data-role={role} role={decorative ? undefined : 'img'}
    aria-label={decorative ? undefined : role === 'judge' ? 'Illustrated adjudicator portrait' : 'Illustrated school debater portrait'}
    aria-hidden={decorative || undefined}
    style={{ backgroundPosition: `${(index % 3) * 50}% ${Math.floor(index / 3) * 100}%` }} />;
}

export function PortraitPicker({ value, onChange, role = 'debater' }) {
  return <details className="portrait-picker">
    <summary>Choose your portrait</summary>
    <div role="group" aria-label="Portrait choices">
      {Array.from({ length: 6 }, (_, index) => <label key={index}>
        <input type="radio" name="card-portrait" checked={value === index}
          onChange={event => {
            onChange(index);
            event.currentTarget.closest('details').open = false;
          }} aria-label={`Portrait ${index + 1}`} />
        <CardPortrait index={index} role={role} decorative />
      </label>)}
    </div>
  </details>;
}
