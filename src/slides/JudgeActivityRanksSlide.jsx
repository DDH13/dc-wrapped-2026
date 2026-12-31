import { NumberText } from '../ui/NumberText';
import { ordinal, fmt1 } from '../utils/format';
import './judgeActivityRanks.css';

export function JudgeActivityRanksSlide({ slide }) {
  const { prelimRank, outRoundRank, prelims, outRounds, prelimAverage, outRoundAverage } = slide.data;
  const records = [
    { key:'prelim', label:'Preliminary rounds', rank:prelimRank, count:prelims, average:prelimAverage },
    { key:'out', label:'Out-rounds', rank:outRoundRank, count:outRounds, average:outRoundAverage },
  ];
  const validAverage = value => Number.isFinite(value) && value >= 0;
  const max = Math.max(5, Math.ceil(Math.max(...records.map(r=>r.count), ...records.filter(r=>validAverage(r.average)).map(r=>r.average)) / 5) * 5);
  return <div className="s judge-activity-ranks">
    <p className="eyebrow">Your time on the panel</p>
    <h2 className="headline">Activity <span className="red">by round</span></h2>
    <div className="judge-activity-bars">
      {records.map((r,i) => <section className={'round-activity round-'+r.key} key={r.key} style={{'--rank-delay':(.3+i*.45)+'s'}}>
        <header><h3>{r.label}</h3><span><strong>{r.count}</strong> round{r.count===1?'':'s'}</span></header>
        {r.rank != null && <p className="round-activity-rank"><NumberText>{ordinal(r.rank)}</NumberText> most active judge</p>}
        <div className="round-activity-track" role="img" aria-label={r.count+' '+r.label.toLowerCase()+' judged'+(validAverage(r.average)?', circuit average '+fmt1(r.average):'')}>
          <span className="round-activity-fill" style={{width:(100*r.count/max)+'%'}}/>
          {validAverage(r.average) && <span className="round-average-pointer" style={{left:(100*r.average/max)+'%'}}><i/><span>Avg <NumberText>{fmt1(r.average)}</NumberText></span></span>}
        </div>
        <div className="round-activity-scale" aria-hidden="true"><NumberText>0</NumberText><NumberText>{max}</NumberText></div>
      </section>)}
    </div>
  </div>;
}
