import './cardPortrait.css';

export function CardPortrait({ index, role = 'debater', decorative = false }) {
  return <span className="card-portrait-art" data-role={role} role={decorative ? undefined : 'img'}
    aria-hidden={decorative || undefined}
    aria-label={decorative ? undefined : role === 'judge' ? 'Illustrated adjudicator portrait' : 'Illustrated school debater portrait'}
    style={{ backgroundPosition: `${(index % 3) * 50}% ${Math.floor(index / 3) * 100}%` }} />;
}

/** All six portraits, so someone can change the assigned gender as well as the face. */
export function PortraitPicker({ value, onChange, role = 'debater' }) {
  return <details className="portrait-picker">
    <summary>Change gender or portrait</summary>
    <div>
      {['Men', 'Women'].map((group, row) => <fieldset key={group}>
        <legend>{group}</legend>
        {[0, 1, 2].map(column => {
          const index = row * 3 + column;
          return <label key={index}>
            <input type="radio" name="card-portrait" checked={value === index}
              onChange={() => onChange(index)}
              onClick={event => {
                // Arrow keys also fire a click, with detail 0; keep the panel open for those.
                if (event.detail > 0) event.currentTarget.closest('details').open = false;
              }} aria-label={`${group}, portrait ${column + 1}`} />
            <CardPortrait index={index} role={role} decorative />
          </label>;
        })}
      </fieldset>)}
    </div>
  </details>;
}
