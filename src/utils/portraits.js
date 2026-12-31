// Both portrait sheets hold six faces: masculine on the top row (0-2), feminine below (3-5).
/**
 * A random-looking portrait that never changes for the same name, so replays and saved cards match.
 * `g` is the API's "M" / "F" and picks the row; anything else can get any of the six.
 */
export function assignedPortrait(name, g) {
  let hash = 2166136261; // FNV-1a
  for (const char of name) hash = Math.imul(hash ^ char.codePointAt(0), 16777619) >>> 0;
  if (g === 'M') return hash % 3;
  if (g === 'F') return 3 + (hash % 3);
  return hash % 6;
}

/** Hair on the partner slide's two drawings. With no code, "You" is short and the partner long. */
export const longHair = (g, partner) => (g ? g === 'F' : partner);
