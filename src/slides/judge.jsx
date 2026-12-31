import { useLayoutEffect, useRef, useState } from 'react';
import { NumberText } from '../ui/NumberText';
import { CellGrid } from '../ui/Charts';
import { RankNumber, RankTrack } from '../ui/RankNumber';
import { ClassroomScene } from '../ui/ClassroomScene';
import { fmt1, plural, signed, topShare } from '../utils/format';

export function JudgeWelcomeSlide({ slide }) {
  const { firstName } = slide.data;
  return (
    <div className="s" style={{ position: 'relative' }}>
      <ClassroomScene/>
      <p className="eyebrow rise">Adjudicator · 2026 season</p>
      <h1 className="headline rise d1" style={{ fontSize: 'clamp(44px, 14vw, 56px)', marginTop: 10 }}>
        Ayubowan,<br /><span className="red">{firstName}.</span>
      </h1>
      <p className="body rise d2" style={{ marginTop: 16, maxWidth: 260 }}>
        You heard every argument. Now let’s hear your story.
      </p>
    </div>
  );
}

export function JudgeRoundsSlide({ slide }) {
  const { prelims, outRounds: elims, total, tournaments, chaired } = slide.data;
  const root = useRef(null);
  useLayoutEffect(() => {
    const container = root.current;
    const section = container.closest('.slide-area');
    if (section.dataset.motion !== 'true' || section.parentElement.querySelector('.progress.paused') || !total) return;
    const counter = container.querySelector('.big-num');
    const cells = [...container.querySelectorAll('.pop')];
    const duration = Math.min(1100, total * 48);
    const delay = 100;
    const animations = cells.map((cell, i) => cell.animate([
      { transform: 'scale(.32)', opacity: 0 },
      { transform: 'none', opacity: 1 },
    ], { delay: delay + i * duration / total, duration: 300, fill: 'backwards', easing: 'ease-out' }));
    counter.textContent = '0';
    let frame;
    let elapsed = 0;
    let last = performance.now();
    function count(now) {
      const paused = section.parentElement.querySelector('.progress.paused') || document.hidden;
      for (const animation of animations) {
        if (paused && animation.playState === 'running') animation.pause();
        if (!paused && animation.playState === 'paused') animation.play();
      }
      if (!paused) elapsed += now - last;
      last = now;
      counter.textContent = Math.min(total, Math.max(0, Math.floor((elapsed - delay - 140) * total / duration) + 1));
      if (elapsed < delay + duration + 300) frame = requestAnimationFrame(count);
    }
    frame = requestAnimationFrame(count);
    return () => {
      cancelAnimationFrame(frame);
      animations.forEach(animation => animation.cancel());
      counter.textContent = total;
    };
  }, [total]);
  return (
    <div className="s" ref={root}>
      <p className="eyebrow rise">This season you judged</p>
      <div className="hero-num rise d1">
        <span className="big-num" style={{ minWidth: String(total).length * .48 + 'em', textAlign: 'center' }}>{total}</span>
        <span className="unit">{total === 1 ? 'round' : 'rounds'}</span>
      </div>
      <div style={{ marginTop: 28 }}>
        <CellGrid
          groups={[{ count: prelims, color: 'var(--white)' }, { count: elims, color: 'var(--red)' }]}
          label={`${plural(prelims, 'prelim')} in white and ${plural(elims, 'out-round')} in red`}
        />
      </div>
      <div className="legend" style={{ marginTop: 12 }}>
        <span><span className="sw" style={{ background: 'var(--white)' }} /><NumberText>{plural(prelims, 'prelim')}</NumberText></span>
        <span><span className="sw" style={{ background: 'var(--red)' }} /><NumberText>{plural(elims, 'out-round')}</NumberText></span>
      </div>
      <dl className="s-foot judge-round-pills">
        <div className="judge-round-pill"><dt>Tournaments</dt><dd>{tournaments}</dd></div>
        {chaired > 0 && <div className="judge-round-pill"><dt>Chaired rounds</dt><dd>{chaired}</dd></div>}
      </dl>
    </div>
  );
}

const MINUTES_PER_DAY = 24 * 60;
const CLOCK_RINGS = [
  { radius: 114, size: 20, color: 'var(--honey)' },
  { radius: 87, size: 16, color: 'var(--paprika)' },
  { radius: 62, size: 12, color: 'var(--petrol-2)' },
].map(({ radius, size, color }) => ({
  size,
  color,
  blocks: Array.from({ length: 24 }, (_, hour) => {
    const angle = ((hour + 0.5) / 24) * 2 * Math.PI;
    const snap = value => Math.round(value / 2) * 2;
    return {
      x: snap(130 + Math.sin(angle) * radius - size / 2),
      y: snap(130 - Math.cos(angle) * radius - size / 2),
    };
  }),
}));

function HourBlock({ x, y, size, fill, color }) {
  const height = Math.round(size * fill);
  return (
    <g>
      <rect className="clock-slot" x={x} y={y} width={size} height={size} fill="var(--biscuit)" opacity=".55" />
      {height > 0 && <rect x={x} y={y + size - height} width={size} height={height} fill={color} />}
      {height === size && <path d={`M${x} ${y}h${size}v2h${2 - size}v${size - 2}h-2z`} fill="var(--crumpet)" opacity=".55" />}
    </g>
  );
}

export function JudgeHoursSlide({ slide }) {
  const { minutes, text } = slide.data;
  const dial = useRef(null);
  const [elapsed, setElapsed] = useState(null);
  const shown = elapsed ?? minutes;
  const dialLimit = CLOCK_RINGS.length * MINUTES_PER_DAY;
  const ringCount = Math.min(CLOCK_RINGS.length, Math.max(1, Math.ceil(minutes / MINUTES_PER_DAY)));
  const shownHours = Math.floor(shown / 60);
  const shownMinutes = shown % 60;

  useLayoutEffect(() => {
    const animation = dial.current.getAnimations().find(item => item.animationName === 'judge-clock-sweep');
    if (!animation) return;
    let frame;
    function updateDial() {
      // The same CSS clock drives the dial and readout and follows the slideshow's pause state.
      const progress = animation.effect.getComputedTiming().progress;
      if (progress == null && animation.playState === 'idle') {
        setElapsed(null);
        return;
      }
      setElapsed(Math.floor(minutes * (progress ?? 0)));
      if ((progress ?? 0) < 1) frame = requestAnimationFrame(updateDial);
    }
    updateDial();
    return () => cancelAnimationFrame(frame);
  }, [minutes]);

  const line = minutes >= 1440 ? 'More than a full day of other people’s speeches.'
    : minutes >= 1440 * 0.8 ? 'Almost a whole day of other people’s speeches.'
      : 'All of it other people’s speeches.';
  return (
    <div className="s jw jw-hours">
      <p className="ask in">You sat and listened for</p>
      <div className="clock" data-ring-count={ringCount} role="img" aria-label={`${text} of speeches. Each ring represents 24 hours.${minutes > dialLimit ? ' The dial shows the first 72 hours.' : ''}`}>
        <svg ref={dial} viewBox="0 0 260 260" shapeRendering="crispEdges" aria-hidden="true">
          {CLOCK_RINGS.slice(0, ringCount).map(({ size, color, blocks }, ring) => (
            <g key={color} data-clock-ring={ring + 1}>
              {blocks.map(({ x, y }, hour) => (
                <HourBlock key={hour} x={x} y={y} size={size} color={color}
                  fill={Math.min(1, Math.max(0, (shown - ring * MINUTES_PER_DAY) / 60 - hour))} />
              ))}
            </g>
          ))}
        </svg>
        <strong className="hero" aria-hidden="true">
          <span>{shownHours}<small>h</small></span>
          <span>{String(shownMinutes).padStart(2, '0')}<small>m</small></span>
        </strong>
      </div>
      <h2 className="say in late">{line}</h2>
    </div>
  );
}

export function JudgeActivitySlide({ slide }) {
  const { rank, judges, percentile } = slide.data;
  const pct = percentile ?? 100 * (1 - (rank - 1) / judges);
  return (
    <div className="s">
      <p className="eyebrow rise">Of <NumberText>{judges}</NumberText> adjudicators, you were the</p>
      <div className="hero-num rise d1"><span className="big-num"><RankNumber value={rank} start={judges}/></span></div>
      <p className="body rise d2" style={{ marginTop: 8 }}>most active this season · <b className="red-ink">top <NumberText>{topShare(pct) + '%'}</NumberText></b></p>
      <div className="rise d3" style={{ marginTop: 28 }}>
        <RankTrack rank={rank} total={judges}/>
      </div>
      <p className="body s-foot rise d4">
        {pct >= 90 ? 'Tournaments run on judges like you. Thank you.' : pct >= 60 ? 'A regular on the circuit. Thank you for showing up.' : 'Every round needs a panel. Thanks for being on it.'}
      </p>
    </div>
  );
}

// Notices per row on the board, by how many there are. The busiest tournaments get the big ones.
const BOARD_ROWS = { 2: [2], 3: [1, 2], 4: [2, 2], 5: [2, 3], 6: [1, 2, 3], 7: [2, 2, 3], 8: [2, 3, 3], 9: [2, 3, 4] };

export function JudgeTournamentsSlide({ slide }) {
  const { top, tied, notices, more } = slide.data;
  const rows = [];
  let at = 0;
  for (const n of BOARD_ROWS[notices.length]) rows.push(notices.slice(at, at += n));
  const size = (row) => row.reduce((n, t) => n + t.rounds, 0);
  return (
    <div className="s jw jw-tournaments">
      <h2 className="say in">{tied > 1 ? 'You had more than one home from home.' : 'Your home from home'}</h2>
      <div className="lead">
        <span className="hero in">{top.rounds}</span>
        <span className="lead-text in">{top.rounds === 1 ? 'round' : 'rounds'} {tied > 1 ? <>at each of<br /><NumberText>{tied}</NumberText> tournaments</> : <>at<br />{top.name}</>}</span>
      </div>
      <ul className="board" aria-label="Rounds judged at each tournament">
        {rows.map((row, r) => (
          <li key={r} style={{ flexGrow: size(row) / row.length }}>
            <ul>
              {row.map((t, i) => (
                <li className="notice" key={t.id} data-top={t.rounds === top.rounds || undefined} style={{ flexGrow: t.rounds, '--i': r * 2 + i }}>
                  <strong>{t.rounds}</strong><span><NumberText>{t.name}</NumberText></span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      {more > 0 && <p className="note">And <NumberText>{more}</NumberText> more.</p>}
    </div>
  );
}

export function JudgeScoresSlide({ slide }) {
  const { rows, average, fieldAverage, lo, hi } = slide.data;
  const at = (v) => `${(100 * (v - lo)) / (hi - lo)}%`;
  const gap = fieldAverage == null ? null : average - fieldAverage;
  return (
    <div className="s jw jw-scores">
      <h2 className="say in">A typical speech from you earned</h2>
      <span className="hero in">{fmt1(average)}</span>
      {gap != null && (
        <p className="ask">
          {Math.abs(gap) < 0.15 ? 'Right on the circuit average.' : <><NumberText>{fmt1(Math.abs(gap))}</NumberText> {gap > 0 ? 'above' : 'below'} the circuit average of <NumberText>{fmt1(fieldAverage)}</NumberText>.</>}
        </p>
      )}
      <div className="slip">
        {rows.map((r, i) => (
          <div className="slip-row" key={r.label} role="img" aria-label={`${r.label} speaker: you gave ${fmt1(r.value)}${r.field != null ? `, circuit average ${fmt1(r.field)}` : ''}`}>
            <span>{r.label} speaker</span><strong>{fmt1(r.value)}</strong>
            <div className="scale">
              {r.field != null && <i className="them" style={{ left: at(r.field) }} />}
              <i className="you" style={{ left: at(r.value), '--from': at(r.field ?? lo), '--i': i }} />
            </div>
          </div>
        ))}
        <div className="slip-ends" aria-hidden="true"><NumberText>{lo}</NumberText><NumberText>{hi}</NumberText></div>
      </div>
      <p className="key"><span><i className="you" />You</span><span><i className="them" />Circuit average</span></p>
    </div>
  );
}

export function JudgeLeaningSlide({ slide }) {
  const { rows, speeches, lead, stamp } = slide.data;
  const max = Math.max(1, ...rows.map((r) => Math.abs(r.value)));
  return (
    <div className="s jw jw-leaning">
      <h2 className="say in">What earns a little extra from you?</h2>
      <div className="msheet">
        <div className="msheet-head"><span>Scoring sheet</span><span><NumberText>{speeches}</NumberText> speeches</span></div>
        <div className="msheet-scale" aria-hidden="true"><span>You give less</span><span>You give more</span></div>
        {rows.map((r, i) => (
          <div className="trait" key={r.key} data-lead={r.key === lead || undefined} style={{ '--i': i }}>
            <span className="trait-name">{r.label}</span>
            <strong>{signed(r.value)}</strong>
            <div className="trait-line">
              <span className="stroke" data-dir={r.value < 0 ? 'less' : 'more'} style={{ width: `${Math.max(2, (50 * Math.abs(r.value)) / max)}%` }}><i /><i /><i /></span>
            </div>
          </div>
        ))}
        <div className="msheet-foot">
          <div className="stamp"><span>{stamp}</span></div>
        </div>
      </div>
    </div>
  );
}

export function JudgeVotesSlide({ slide }) {
  const { prop, opp } = slide.data;
  const gap = Math.abs(prop - opp);
  const max = Math.max(prop, opp);
  const cols = max <= 9 ? 3 : max <= 20 ? 4 : 5;
  const benches = [
    { key: 'prop', label: 'Proposition', n: prop },
    { key: 'opp', label: 'Opposition', n: opp },
  ];
  return (
    <div className="s jw jw-votes">
      <h2 className="say in">Which bench won your vote?</h2>
      <div className="hero in"><span>{prop}</span><i>–</i><span>{opp}</span></div>
      <p className="say answer in late">{gap === 0 ? 'Dead even.' : <>{prop > opp ? 'Proposition' : 'Opposition'}, by <NumberText>{gap}</NumberText>.</>}</p>
      <div className="benches" role="img" aria-label={`${plural(prop, 'vote')} for Proposition, ${opp} for Opposition`} style={{ '--cols': cols, '--rows': Math.ceil(max / cols) }}>
        {benches.map((b) => (
          <div className="bench" data-side={b.key} key={b.key}>
            <div className="votes">{Array.from({ length: b.n }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
            <div className="bench-front">{b.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

const dissentPercent = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 1 });

function SealedEnvelope() {
  return (
    <div className="dissent-envelope" aria-hidden="true">
      <svg className="dissent-pocket" viewBox="0 0 100 60" shapeRendering="crispEdges">
        <path fill="#A9764A" d="M0 0h100v60H0z"/>
        <path fill="#DFBC94" d="M0 0l50 36L100 0v60H0z"/>
        <path fill="#eac89e" stroke="#A9764A" d="M0 60l45-35h10l45 35"/>
        <path fill="none" stroke="#60271C" strokeWidth="2" d="M1 1h98v58H1z"/>
      </svg>
      <svg className="dissent-flap" viewBox="0 0 100 60" shapeRendering="crispEdges">
        <path fill="#A9764A" d="M2 3h96v4L54 40h-8L2 7z"/>
        <path fill="#f2d5ab" stroke="#60271C" strokeWidth="1.5" d="M1 1h98v3L54 36h-8L1 4z"/>
      </svg>
      {['left', 'right'].map(side => (
        <svg className={'dissent-wax ' + side} key={side} viewBox="0 0 24 24" shapeRendering="crispEdges">
          <path fill="#762319" d="M7 1h10v2h4v4h2v10h-2v4h-4v2H7v-2H3v-4H1V7h2V3h4z"/>
          <path fill="#B53324" d="M7 1h10v2h3v3h2v10h-2v3h-3v2H7v-2H4v-3H2V6h2V3h3z"/>
          <path fill="none" stroke="#ed8152" d="M5 12V8h2V6h2V5h7v2h2v2"/>
          <path fill="#F5E2CE" d="M7 11h2v2h2v-2h2V9h2V7h2v4h-2v2h-2v2h-2v2H9v-2H7z"/>
        </svg>
      ))}
    </div>
  );
}

export function JudgeDissentSlide({ slide }) {
  const { percent, minority } = slide.data;
  const rate = percent > 0 && percent < 0.1 ? '<0.1%' : dissentPercent.format(percent / 100);
  return (
    <div className="s jw jw-dissent">
      <h2 className="say in">The sealed decision</h2>
      <div className="dissent-scene">
        <div className="dissent-ballot">
          <div className="dissent-heading">Confidential ballot</div>
          <p className="dissent-label">Your dissent rate</p>
          <strong className="hero dissent-figure">{rate}</strong>
          <div className="dissent-fold">
            Votes in the minority
          </div>
        </div>
        <SealedEnvelope />
      </div>
      <p className="dissent-caption">
        {percent === 0 ? 'You voted with the majority every time.'
          : minority != null ? <>{minority === 1 ? 'Once' : minority + ' times'} you saw the round differently.</>
            : 'Some calls went the other way.'}
      </p>
    </div>
  );
}
