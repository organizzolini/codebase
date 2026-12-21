// 🔐 Private Constants

// 🔑 Public Constants

/** Latin enclitics written onto a word's end, as folded spellings. */
export const ENCLITIC_SUFFIXES = ["que", "ue", "ne"] as const;

/** The fewest letters a word keeps once an enclitic comes off. */
export const ENCLITIC_MINIMUM_BASE_LENGTH = 2;

/** How many word types a relink writes at a time. */
export const RELINK_CHUNK_SIZE = 2000;
