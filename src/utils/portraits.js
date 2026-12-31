// Both portrait sheets hold six faces: masculine on the top row (0-2), feminine below (3-5).
/** The portrait a card opens on. `g` is the API's "M" / "F"; anything else gets the first one. */
export const startingPortrait = (g) => (g === 'F' ? 3 : 0);

/** Hair on the partner slide's two drawings. With no code, "You" is short and the partner long. */
export const longHair = (g, partner) => (g ? g === 'F' : partner);
