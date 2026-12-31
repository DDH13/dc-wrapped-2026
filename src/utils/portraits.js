// Both portrait sheets hold six faces: masculine on the top row (0-2), feminine below (3-5).
const hashOf = (text) => {
  let hash = 2166136261; // FNV-1a
  for (const char of text) hash = Math.imul(hash ^ char.codePointAt(0), 16777619) >>> 0;
  return hash;
};

/**
 * The portrait someone starts with: random-looking, but always the same for the same name.
 * `g` is the API's "M" / "F" and picks the row; anything else can get any of the six.
 */
export function assignedPortrait(name, g) {
  const hash = hashOf(name);
  if (g === 'M') return hash % 3;
  if (g === 'F') return 3 + (hash % 3);
  return hash % 6;
}

/** The code for a portrait's row, for drawings that follow a chosen portrait. */
export const portraitCode = (index) => (index < 3 ? 'M' : 'F');

// The person's own choice, kept on this device. The key holds a hash, not their name.
const choiceKey = (role, name) => `dc-wrapped-portrait:${role}:${hashOf(name)}`;

/** The saved choice (0-5), or null. */
export function loadPortrait(role, name) {
  try {
    const saved = localStorage.getItem(choiceKey(role, name));
    return /^[0-5]$/.test(saved ?? '') ? Number(saved) : null;
  } catch {
    return null;
  }
}

export function savePortrait(role, name, index) {
  try {
    localStorage.setItem(choiceKey(role, name), String(index));
  } catch {
    // Storage is blocked or full: the choice still lasts for this visit.
  }
}

/** Hair on the partner slide's two drawings. With no code, "You" is short and the partner long. */
export const longHair = (g, partner) => (g ? g === 'F' : partner);
