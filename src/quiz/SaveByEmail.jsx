import { useState } from 'react';

/** Saves a result online under an email. Someone who came from their Wrapped only sees this to retry. */
export function SaveByEmail({ email, role, sending, error, onSend }) {
  const [address, setAddress] = useState(email);
  const [as, setAs] = useState(role ?? 'debater');
  const [invalid, setInvalid] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    const trimmed = address.trim();
    const bad = !/^\S+@\S+\.\S+$/.test(trimmed);
    setInvalid(bad);
    if (!bad) onSend(trimmed, as);
  };

  if (email) {
    return (
      <div className="quiz-save" role="status">
        {sending ? <p className="hint">Saving for {email}…</p> : (
          <>
            <p className={error ? 'form-error' : 'hint'}>{error || 'This result is only on this device.'}</p>
            <button type="button" className="ghost center" onClick={() => onSend(email, role)}>{error ? 'Try again' : `Save for ${email}`}</button>
          </>
        )}
      </div>
    );
  }

  return (
    <form className="quiz-save" onSubmit={submit} noValidate>
      <h2 className="px">See who else got this type</h2>
      <p className="hint" id="quiz-email-help">
        Your result is on this device. Add the email you registered with, and your name joins the list others with your type can see.
      </p>
      <fieldset disabled={sending}>
        <legend className="sr-only">I am a</legend>
        {['debater', 'judge'].map((option) => (
          <label key={option}>
            <input type="radio" name="quiz-role" value={option} checked={as === option} onChange={() => setAs(option)} />
            {option === 'judge' ? 'I judged' : 'I debated'}
          </label>
        ))}
      </fieldset>
      <label className="field-label" htmlFor="quiz-email">Email</label>
      <input
        id="quiz-email" className="field" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com"
        value={address} onChange={(e) => setAddress(e.target.value)} disabled={sending}
        aria-invalid={invalid || Boolean(error)} aria-describedby="quiz-email-help quiz-email-error"
      />
      <p id="quiz-email-error" className="form-error" role="alert">{invalid ? 'That doesn’t look like an email address.' : error}</p>
      <button type="submit" className="ghost center" disabled={sending}>{sending ? 'Saving…' : 'Save my result'}</button>
    </form>
  );
}
