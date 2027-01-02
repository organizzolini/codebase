// 🔐 Private Constants

// 🔑 Public Constants

/** Where a pronunciation came from. */
export const pronunciationSource = {
  lexicon: "lexicon",
  pronunciationDictionary: "pronunciation-dictionary",
} as const;

/** The pronunciation sources, as the enum column lists them. */
export const pronunciationSources = Object.values(pronunciationSource);
