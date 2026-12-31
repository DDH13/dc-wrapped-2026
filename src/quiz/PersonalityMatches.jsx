import { useEffect, useState } from 'react';
import { fetchPeopleByPersonality } from '../api';
import { Dialog } from '../ui/Dialog';

export function PersonalityMatches({ type, onClose }) {
  const [people, setPeople] = useState(null); // {debaters, judges}
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPeopleByPersonality(type.code)
      .then((data) => {
        if (active) setPeople(data);
      })
      .catch((err) => {
        console.error(err);
        if (active) setFailed(true);
      });
    return () => { active = false; };
  }, [type.code]);

  const groups = people ? [['Debaters', people.debaters], ['Judges', people.judges]].filter(([, names]) => names.length) : [];
  return (
    <Dialog labelledBy="matches-title" onClose={onClose}>
      <h2 className="headline" id="matches-title">{type.name}</h2>
      <div role="status">
        {failed ? <p className="body">We couldn’t load the list. Try again in a moment.</p>
          : !people ? <p className="body">Looking…</p>
            : !groups.length && <p className="body">Nobody has saved this type yet.</p>}
      </div>
      {groups.map(([label, names]) => (
        <section key={label}>
          <h3 className="small">{label}</h3>
          <ul className="quiz-people">{names.map((name, i) => <li key={i}>{name}</li>)}</ul>
        </section>
      ))}
      <button type="button" className="cta center" onClick={onClose}>Close</button>
    </Dialog>
  );
}
