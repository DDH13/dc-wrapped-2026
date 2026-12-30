import { NumberText } from '../ui/NumberText';
import { signed } from '../utils/format';
import './judgePersonality.css';

function Pen({ gold = false }) {
  return <g className="judging-pen" fill={gold ? '#E5A657' : '#B53324'}><path d="M168 12h12v12h12v60h-12V24h-12z"/><path d="M168 24h12v64h-12z"/><path d="M168 88h12v12h-6v12h-6z" fill="#60271c"/><path d="M171 28h3v52h-3z" fill="#F5E2CE"/></g>;
}

export function JudgeTendenciesSlide({ slide }) {
  const { harsh, even, lenient, total } = slide.data;
  const rows = [{ label: 'Lower', n: harsh, kind: 'lower' }, { label: 'On par', n: even, kind: 'neutral' }, { label: 'Higher', n: lenient, kind: 'higher' }];
  return <div className="s judging-story">
    <p className="eyebrow">The marks behind your ballots</p>
    <h2 className="headline">Tough or<br/><span className="red">generous?</span></h2>
    <p className="body judging-intro">Compared with other judges who scored the same speakers.</p>
    <div className="judging-distribution" role="img" aria-label={rows.map(r => r.label + ': ' + Math.round(100*r.n/total) + '%').join(', ')}>
      {rows.map(r => <span key={r.kind} className={'distribution-part '+r.kind} style={{ width:100*r.n/total+'%' }}/>) }
    </div>
    <div className="judging-legend">{rows.map(r => <div key={r.kind}><i className={r.kind}/><strong>{Math.round(100*r.n/total)}<small>%</small></strong><span>{r.label}</span></div>)}</div>
    <p className="judging-explanation">Lower and higher mean at least half a point from the comparison score.</p>
    <p className="judging-base"><NumberText>{total}</NumberText> qualifying speeches</p>
  </div>;
}

export function JudgeMagnitudeSlide({ slide }) {
  const { kind, value, count, field } = slide.data;
  const gold = kind === 'lenient';
  return <div className={'s judging-story judging-magnitude '+(gold ? 'judging-gold' : 'judging-red')}>
    <p className="eyebrow">{gold ? 'And when you went higher...' : 'When you scored lower...'}</p>
    <h2 className="headline">{gold ? 'Feeling' : 'The red'}<br/><span className="red">{gold ? 'generous.' : 'pen.'}</span></h2>
    <div className="judging-paper">
      <svg className="judging-ballot" viewBox="0 0 240 150" aria-hidden="true" shapeRendering="crispEdges">
        <path d="M34 10h124v6h6v120H34z" fill="#60271c" opacity=".2"/>
        <path d="M28 4h124v6h6v120H28z" fill="#fff6e9" stroke="#986644" strokeWidth="2"/>
        <path d="M42 24h76v4H42zm0 15h91v3H42zm0 15h66v3H42zm0 48h98v2H42z" fill="#DFBC94"/>
        <path className="judging-ink" d={gold ? 'M70 73h40m-20-20v40' : 'M58 68h70m-62 12h56'} stroke={gold ? '#b17620' : '#B53324'} strokeWidth="6" pathLength="1"/>
        <Pen gold={gold}/>
      </svg>
      <div className="judging-mark"><span>{signed(value)}</span><small>points</small></div>
      <p>{gold ? 'Leniency' : 'Harshness'}</p>
    </div>
    <p className="judging-count"><NumberText>{count}</NumberText> speeches marked {gold ? 'higher' : 'lower'}</p>
    {field != null && <p className="judging-reference">Circuit {gold ? 'leniency' : 'harshness'} <NumberText>{signed(field)}</NumberText> points</p>}
    <p className="judging-base">Relative to the comparison score</p>
  </div>;
}

export function JudgeSentimentSlide({ slide }) {
  const { value, field } = slide.data;
  const tilt = value < -.1 ? -8 : value > .1 ? 8 : 0;
  const label = tilt < 0 ? 'The red pen' : tilt > 0 ? 'The generous marker' : 'The perfect balance';
  return <div className="s judging-story judging-sentiment" style={{ '--scale-tilt':tilt+'deg' }}>
    <p className="eyebrow">All those marks add up to...</p>
    <h2 className="headline">Your judging<br/><span className="red">DNA.</span></h2>
    <svg className="judging-scale" viewBox="0 0 280 170" aria-hidden="true" shapeRendering="crispEdges">
      <path d="M134 64h12v80h34v8h12v8H88v-8h12v-8h34z" fill="#986644"/>
      <g className="judging-beam">
        <path d="M32 44h216v8H32z" fill="#60271c"/>
        <path d="M48 52v54m184-54v54" stroke="#986644" strokeWidth="3"/>
        <path d="M20 108h56v8H20zm184 0h56v8h-56z" fill="#986644"/>
        <path d="M26 86h44v20H26z" fill="#B53324"/><path d="M210 86h44v20h-44z" fill="#E5A657"/>
        <path d="M32 91h32v4H32zm184 0h32v4h-32z" fill="#F5E2CE"/>
      </g>
      <path d="M134 40h12v16h-12z" fill="#E5A657"/>
    </svg>
    <div className="judging-sentiment-value">{value > 0 ? '+' : ''}{value.toFixed(2)}</div>
    <p className="judging-personality">{label}</p>
    <p className="judging-reference">{tilt < 0 ? 'You tend to score below the comparison score.' : tilt > 0 ? 'You tend to score above the comparison score.' : 'Your marks balance around the comparison score.'}</p>
    {field != null && <p className="judging-base">Circuit sentiment <NumberText>{(field > 0 ? '+' : '') + field.toFixed(2)}</NumberText></p>}
  </div>;
}
