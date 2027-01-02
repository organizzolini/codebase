// 🔐 Private Constants

// 🔑 Public Constants

/** The periods an author is grouped into for filtering and sorting. */
export const authorEra = {
  archaic: "Archaic",
  classical: "Classical",
  imperial: "Imperial",
  late: "Late",
  medieval: "Medieval",
  neoLatin: "Neo-Latin",
} as const;

/** Every author era, in the order of `authorEra`. */
export const authorEras = Object.values(authorEra);

/** The sources a text can be ingested from. */
export const textCollection = {
  csel: "CSEL",
  edcs: "EDCS",
  perseus: "Perseus",
  theLatinLibrary: "The Latin Library",
} as const;

/** Every text collection, in the order of `textCollection`. */
export const textCollections = Object.values(textCollection);
