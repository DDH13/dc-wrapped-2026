export function TeaserSlide({ slide }) {
  const { setup, line, variant, subtext } = slide.data;
  return (
    <div data-teaser={variant} className={`s jw judge-teaser${variant === 'tabs-card' || variant === 'rank-drop' ? ' tabs-teaser-card' : ''}${variant === 'rank-drop' ? ' rank-drop-card' : ''}`}>
      {setup && <p className="judge-teaser-setup">{setup}</p>}
      <h2 className="judge-teaser-line">{line}</h2>
      {subtext && <p className="teaser-subtext">{subtext}</p>}
    </div>
  );
}
