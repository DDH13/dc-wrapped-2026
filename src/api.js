// Wrapped data comes from debate-tracker-v2 (GET /api/v1/wrapped/{debater|judge}?email=).
// Quiz results are saved there too; without an API the quiz keeps them on this device only.

export class NotFoundError extends Error {}
export class NetworkError extends Error {}
export class RateLimitError extends Error {}

const apiDomain = () => import.meta.env.VITE_API_DOMAIN;

export const quizSavingEnabled = Boolean(import.meta.env.VITE_API_DOMAIN);

const LOOKUP_TIMEOUT = 60000; // ms: the first request after a quiet spell can take about 30 s

/** role: 'debater' | 'judge'. Throws NotFoundError, RateLimitError or NetworkError. */
export async function fetchWrapped(role, email) {
  const domain = apiDomain();
  if (!domain) throw new NetworkError('VITE_API_DOMAIN is not set');
  // Not AbortSignal.timeout(): phones on iOS 15 and older don't have it.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), LOOKUP_TIMEOUT);
  try {
    const response = await fetch(`${domain}/api/v1/wrapped/${role}?email=${encodeURIComponent(email)}`, { signal: controller.signal });
    if (response.status === 404) throw new NotFoundError('No Wrapped for that email');
    if (response.status === 429) throw new RateLimitError('Too many lookups');
    if (!response.ok) throw new NetworkError(`API error ${response.status}`);
    return await response.json();
  } catch (err) {
    if (err instanceof NotFoundError || err instanceof RateLimitError || err instanceof NetworkError) throw err;
    throw new NetworkError(err.message);
  } finally {
    clearTimeout(timer);
  }
}

/** Save a quiz result under the email someone registered with. role: 'debater' | 'judge'. */
export async function saveQuizResult(email, role, personality) {
  const response = await fetch(`${apiDomain()}/api/v1/wrapped/personality`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role, email, personality }),
  });
  if (response.status === 404) throw new NotFoundError(`No ${role} with that email`);
  if (response.status === 429) throw new RateLimitError('Too many saves');
  if (!response.ok) throw new NetworkError(`API error ${response.status}`);
}

/** Names of the people who got a type: {debaters, judges}. */
export async function fetchPeopleByPersonality(personality) {
  const response = await fetch(`${apiDomain()}/api/v1/wrapped/personality/${personality}`);
  if (!response.ok) throw new NetworkError(`API error ${response.status}`);
  return response.json();
}
