// 🔐 Private Constants

// 🔑 Public Constants

/** What a card slot says while it has no lexeme to show. */
export const HISTORY_LEXEME_STATUS = {
  failed: "Could not load this entry.",
  loading: "Loading the entry…",
  missing: "This word is not in the dictionary.",
} as const;
