// 🏷️ Types

/**
 * Reads the numerals that end a text title.
 */
export interface UseTitleNumeralsResult {
  /** The values of the numerals that end a title, in order. */
  trailingNumerals: (tokens: readonly string[]) => number[];
  // TODO: Declare what the hook returns.
}
