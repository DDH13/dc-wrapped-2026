import { useRef, useState } from 'react';
import { PixelLogo } from '../../src/ui/Pixel';
import { Student } from '../../src/ui/Arcade';
import { NumberText } from '../../src/ui/NumberText';
import { ordinal, plural, signed } from '../../src/utils/format';
import { shareCard } from '../../src/utils/shareCard';
import { RedPen, Seat } from './art';
import { MINUTES_PER_ROUND, STANDS_OUT, circuitMarks, leaningOf, listening, ringBlocks } from './data';

const words = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const inWords = (n) => words[n] ?? String(n);

/* 1. How much did you judge? ------------------------------------------------ */
export function Rounds({ judge }) {
  const { total, prelims, outRounds, rank, judges } = judge.rounds;
  const cols = total <= 5 ? total : total <= 30 ? 6 : total <= 42 ? 7 : 9;
  const rows = [];
  for (let i = 0; i < total; i += cols) rows.push(Array.from({ length: Math.min(cols, total - i) }, (_, k) => i + k));
  return (
    <div className="pj pj-rounds">
      <h2 className="lead">
        <span className="hero in">{total}</span>
        <span className="lead-text in">{total === 1 ? 'round' : 'rounds'}<br />judged</span>
      </h2>
      {rank <= judges / 4 && (
        <p className="ribbon in late"><b>{ordinal(rank)}</b> most active of <NumberText>{judges}</NumberText> judges</p>
      )}
      <div className="gallery" data-few={total <= 5 || undefined} role="img" aria-label={`${prelims} prelims and ${outRounds} out-rounds, one seat each`}>
        {rows.map((row, r) => (
          <div className="tier" key={r} style={{ '--cols': cols, '--inset': rows.length - 1 - r }}>
            {row.map((i) => (
              <span className="seat" key={i} data-out={i >= prelims || undefined} style={{ '--i': i }}><Seat out={i >= prelims} /></span>
            ))}
          </div>
        ))}
      </div>
      <div className="key">
        <span><Seat /><NumberText>{plural(prelims, 'prelim')}</NumberText></span>
        {outRounds > 0 && <span><Seat out /><NumberText>{plural(outRounds, 'out-round')}</NumberText></span>}
      </div>
    </div>
  );
}

/* 2. How long did you listen? ------------------------------------------------ */
export function Hours({ judge }) {
  const { total } = judge.rounds;
  const time = listening(total);
  const lap = Math.floor(time.h / 24);
  const inLap = (time.minutes % 1440) / 60;
  const days = time.minutes / 1440;
  const line = days >= 1 ? 'More than a full day of other people’s speeches.'
    : days >= 0.8 ? 'Almost a whole day of other people’s speeches.'
      : 'All of it other people’s speeches.';
  return (
    <div className="pj pj-hours">
      <p className="ask in">You sat and listened for</p>
      <div className="clock" role="img" aria-label={`${time.text} of speeches, drawn on a 24 hour dial`}>
        <svg viewBox="0 0 260 260" shapeRendering="crispEdges" aria-hidden="true">
          {ringBlocks.map(({ x, y }, i) => {
            const fill = Math.max(0, Math.min(1, inLap - i));
            return (
              <g key={i}>
                <rect x={x} y={y} width="22" height="22" fill={lap ? '#E5A657' : '#1F4E5A'} />
                {fill > 0 && <g className="tick" style={{ '--i': i }}>
                  <rect x={x} y={y + Math.round(22 * (1 - fill))} width="22" height={Math.round(22 * fill)} fill={lap ? '#B53324' : '#E5A657'} />
                  {fill === 1 && <path d={`M${x} ${y}h22v3h-19v19h-3z`} fill="#F5E2CE" opacity=".55" />}
                </g>}
              </g>
            );
          })}
        </svg>
        <strong className="hero">{time.h > 0 && <span>{time.h}<small>h</small></span>}{time.m > 0 && <span>{time.m}<small>m</small></span>}</strong>
      </div>
      <h2 className="say in late">{line}</h2>
      <p className="note"><NumberText>{plural(total, 'round')}</NumberText>, about <NumberText>{MINUTES_PER_ROUND}</NumberText> minutes of speaking time in each</p>
    </div>
  );
}

/* 3. Tough or generous? ------------------------------------------------------ */
export function Piles({ judge }) {
  const { lower, par, higher } = judge.marks;
  const total = lower + par + higher;
  const piles = [
    { key: 'lower', label: 'Lower', n: lower },
    { key: 'par', label: 'On par', n: par },
    { key: 'higher', label: 'Higher', n: higher },
  ].map((p) => ({ ...p, rate: (100 * p.n) / total, circuit: circuitMarks[p.key] }));
  const max = Math.max(lower, par, higher);
  // The headline is the pile furthest above the average judge's, if any is clearly above.
  const furthest = [...piles].sort((x, y) => (y.rate - y.circuit) - (x.rate - x.circuit))[0];
  const stands = furthest.rate - furthest.circuit >= STANDS_OUT;
  const lead = stands ? furthest : piles.find((p) => p.n === max);
  const line = stands ? `Often ${lead.label.toLowerCase()}.` : 'Close to average.';
  // One sheet per speech up to 40, then sheets stand for several.
  const per = Math.max(1, Math.ceil(max / 40));
  return (
    <div className="pj pj-piles">
      <h2 className="say in">Tough or generous?<br /><span className="answer">{line}</span></h2>
      <p className="note">On par is within half a point of what other judges gave the same speaker. Dashed lines show the average judge.</p>
      <div className="desk">
        <div className="stacks" role="img" aria-label={piles.map((p) => `${p.label}: ${Math.round(p.rate)}%, average judge ${Math.round(p.circuit)}%`).join('. ')} style={{ '--max': Math.max(max, ...piles.map((p) => (p.circuit * total) / 100)) / per }}>
          {piles.map((p) => (
            <div className="stack" data-kind={p.key} data-top={p === lead || undefined} key={p.key}>
              <b className="average" style={{ '--at': (p.circuit * total) / 100 / per }} />
              {Array.from({ length: Math.ceil(p.n / per) }, (_, i) => (
                <i key={i} style={{ '--i': i, '--x': `${[0, 2, -2, 1, -1, 3, 0, -3][(i * 5 + p.n) % 8]}px` }} />
              ))}
            </div>
          ))}
        </div>
        <div className="desk-front">
          {piles.map((p) => (
            <div key={p.key} data-top={p === lead || undefined}>
              <strong>{Math.round(p.rate)}<small>%</small></strong>
              <span>{p.label}</span>
              <em><NumberText>{`average ${Math.round(p.circuit)}%`}</NumberText></em>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 4. What earns a little extra from you? ------------------------------------- */
function Stroke({ value, max }) {
  // A pen stroke on a 4px grid: two passes with ragged ends, drawn away from the centre line.
  const len = Math.max(4, Math.round((Math.abs(value) / max) * 100));
  const w = `${len / 2}%`;
  return <span className="stroke" data-dir={value < 0 ? 'less' : 'more'} style={{ width: w }}><i /><i /><i /></span>;
}

export function Leaning({ judge }) {
  const { rows, speeches } = judge.leaning;
  const lead = leaningOf(judge.leaning);
  const max = Math.max(1, ...rows.map((r) => Math.abs(r.value)));
  return (
    <div className="pj pj-leaning">
      <h2 className="say in">What earns a little extra from you?</h2>
      <div className="msheet">
        <div className="msheet-head"><span>Marking sheet</span><span><NumberText>{speeches}</NumberText> speeches</span></div>
        <div className="msheet-scale" aria-hidden="true"><span>You give less</span><span>You give more</span></div>
        {rows.map((r, i) => (
          <div className="trait" key={r.key} data-lead={r === lead || undefined} style={{ '--i': i }}>
            <span className="trait-name">{r.label}</span>
            <strong>{signed(r.value)}</strong>
            <div className="trait-line"><Stroke value={r.value} max={max} /></div>
          </div>
        ))}
        <div className="msheet-foot">
          <div className="stamp"><span>{lead ? `${lead.label} first` : 'No favourites'}</span></div>
          <RedPen className="pen" />
        </div>
      </div>
      <p className="note">Points above or below other judges for the same speakers, once your overall marking level is set aside.</p>
    </div>
  );
}

/* 5. What was your closest call? --------------------------------------------- */
export function Closest({ judge }) {
  const m = [...judge.margins].sort((a, b) => a - b);
  const min = m[0];
  const count = m.filter((x) => x === min).length;
  const near = m.filter((x) => x <= 5).length;
  const last = Math.min(20, Math.max(10, Math.floor(m[m.length - 1])));
  const bins = Array.from({ length: last + 1 }, (_, b) => m.filter((x) => Math.min(last, Math.floor(x)) === b));
  const tallest = Math.max(...bins.map((b) => b.length));
  return (
    <div className="pj pj-closest">
      <p className="ask in">Your closest ballot was decided by</p>
      <h2 className="lead"><span className="hero in">{min}</span><span className="lead-text in">{min === 1 ? 'point' : 'points'}</span></h2>
      <p className="note big in late">{count > 1 ? `It happened ${count === 2 ? 'twice' : `${inWords(count)} times`}.` : 'It only happened once.'}</p>
      <div className="measure" role="img" aria-label={`${m.length} scored ballots by winning margin, from ${min} to ${m[m.length - 1]} points. ${near} were decided by 5 points or fewer.`} style={{ '--bins': last + 1, '--tall': Math.max(5, tallest) }}>
        <div className="drops">
          {bins.map((b, i) => (
            <div key={i}>{b.map((x, k) => <i key={k} data-hit={x === min || undefined} style={{ '--i': i + k }} />)}</div>
          ))}
        </div>
        <div className="ruler">
          {bins.map((_, i) => <span key={i} data-major={i % 5 === 0 || undefined}>{i % 5 === 0 ? i + (i === 20 ? '+' : '') : ''}</span>)}
        </div>
      </div>
      <p className="note"><NumberText>{`${near} of the ${m.length} ballots you scored had 5 points or fewer between the teams.`}</NumberText></p>
    </div>
  );
}

/* 6. The card ---------------------------------------------------------------- */
export function Card({ judge, toast }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const lead = judge.leaning && leaningOf(judge.leaning);
  const { total, rank, judges } = judge.rounds;
  const run = async (mode) => {
    setBusy(true);
    try {
      toast(await shareCard(ref.current, { filename: 'dc-wrapped-2026-judge-prototype.png', title: 'DC Wrapped 2026', mode }));
    } catch (err) {
      console.error(err);
      toast('Couldn’t make the image. Try a screenshot instead.');
    } finally {
      setBusy(false);
    }
  };
  const closest = Math.min(...judge.margins);
  const facts = [
    [total, total === 1 ? 'round judged' : 'rounds judged'],
    [listening(total).text, 'of listening'],
    rank <= judges / 4
      ? [ordinal(rank), `most active of ${judges}`]
      : [judge.rounds.tournaments, judge.rounds.tournaments === 1 ? 'tournament' : 'tournaments'],
    judge.margins.length > 0 && [`${closest} ${closest === 1 ? 'pt' : 'pts'}`, 'closest ballot'],
  ].filter(Boolean);
  return (
    <div className="pj pj-card">
      <div className="strap" aria-hidden="true" />
      <div className="badge" ref={ref}><div className="badge-paper">
        <div className="badge-head"><i aria-hidden="true" /><span>DC Wrapped <b>2026</b></span><PixelLogo size={26} circle="#F5E2CE" slash="#B53324" /></div>
        <div className="badge-id">
          <div className="badge-face"><Student /></div>
          <div><h2>{judge.name}</h2><p>Adjudicator</p></div>
        </div>
        <dl>
          {facts.map(([value, label]) => <div key={label}><dt><NumberText>{label}</NumberText></dt><dd>{value}</dd></div>)}
        </dl>
        <div className="badge-foot">
          <div className="stamp"><span>{lead ? `${lead.label} first` : 'On the panel'}</span></div>
          <span className="org">#DCWrapped2026</span>
        </div>
      </div></div>
      <div className="card-buttons">
        <button type="button" className="press hot" disabled={busy} onClick={() => run('share')}>Share card</button>
        <button type="button" className="press" disabled={busy} onClick={() => run('save')}>Save image</button>
      </div>
    </div>
  );
}
