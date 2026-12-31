import { NumberText } from '../ui/NumberText';
import './judgePersonality.css';

const markingPercent = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 1 });
const markingPoints = new Intl.NumberFormat('en', { maximumFractionDigits: 0 });

function Pen({ gold = false }) {
  return <g className="judging-pen" fill={gold ? '#E5A657' : '#B53324'}><path d="M168 12h12v12h12v60h-12V24h-12z"/><path d="M168 24h12v64h-12z"/><path d="M168 88h12v12h-6v12h-6z" fill="#60271c"/><path d="M171 28h3v52h-3z" fill="#F5E2CE"/></g>;
}

export function JudgeMagnitudeSlide({ slide }) {
  const { kind, value, count, considered } = slide.data;
  const gold = kind === 'lenient';
  const direction = gold ? 'above' : 'below';
  const average = Math.abs(value);
  // The API supplies a rounded mean, so the total is an estimate.
  const estimatedTotal = average * count;
  const points = estimatedTotal > 0 && estimatedTotal < 1 ? '<1' : markingPoints.format(estimatedTotal);
  const share = considered ? count / considered : null;
  const rate = share == null ? null : share < 0.001 ? '<0.1%' : markingPercent.format(share);
  return <div className={'s judging-story judging-magnitude '+(gold ? 'judging-gold' : 'judging-red')}>
    <p className="eyebrow">Across the speeches we compared, you judged</p>
    <h2 className="headline">{gold ? 'Leniently' : 'Strictly'}</h2>
    <p className="judging-count">
      {rate ? <><strong><NumberText>{rate}</NumberText></strong> of the time.</>
        : <>on <strong><NumberText>{count}</NumberText></strong> {count === 1 ? 'speech' : 'speeches'}.</>}
    </p>
    <div className="judging-paper">
      <svg className="judging-ballot" viewBox="0 0 240 150" aria-hidden="true" shapeRendering="crispEdges">
        <path d="M34 10h124v6h6v120H34z" fill="#60271c" opacity=".2"/>
        <path d="M28 4h124v6h6v120H28z" fill="#fff6e9" stroke="#986644" strokeWidth="2"/>
        <path d="M42 24h76v4H42zm0 15h91v3H42zm0 15h66v3H42zm0 48h98v2H42z" fill="#DFBC94"/>
        <path className="judging-ink" d={gold ? 'M70 73h40m-20-20v40' : 'M58 68h70m-62 12h56'} stroke={gold ? '#b17620' : '#B53324'} strokeWidth="6" pathLength="1"/>
        <Pen gold={gold}/>
      </svg>
      <p>Across those speeches, that adds up to about</p>
      <div className="judging-mark"><span>{points}</span><small>{points === '1' ? 'point' : 'points'}</small></div>
      <p>{direction} the comparison score in total.</p>
    </div>
    <p className="judging-base">That’s <NumberText>{average.toFixed(1)}</NumberText> {average.toFixed(1) === '1.0' ? 'point' : 'points'} {gold ? 'higher' : 'lower'} per speech on average.</p>
  </div>;
}

export function JudgeSentimentSlide({ slide }) {
  const { value, field } = slide.data;
  const tilt = value < -.1 ? -8 : value > .1 ? 8 : 0;
  const label = tilt < 0 ? 'The red pen' : tilt > 0 ? 'The generous scorer' : 'The perfect balance';
  return <div className="s judging-story judging-sentiment" style={{ '--scale-tilt':tilt+'deg' }}>
    <p className="eyebrow">All those scores add up to...</p>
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
    <p className="judging-reference">{tilt < 0 ? 'You tend to score below the comparison score.' : tilt > 0 ? 'You tend to score above the comparison score.' : 'Your scores balance around the comparison score.'}</p>
    {field != null && <p className="judging-base">Circuit sentiment <NumberText>{(field > 0 ? '+' : '') + field.toFixed(2)}</NumberText></p>}
  </div>;
}
