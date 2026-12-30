// 🏷️ Types

/** A row of the shared builder's level: no heading past the end. */
export interface DictionaryLevelRow {
  count: null | number;
  /** The place of the path answered. */
  path: number;
  slug: null | string;
  total: number;
}
