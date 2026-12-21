// 🏷️ Types

/** Dictionary words as `[spelling, id]` pairs, grouped by looser spellings. */
export interface WordIndex {
  diphthongs: Map<string, [string, string][]>;
  folded: Map<string, [string, string][]>;
}
