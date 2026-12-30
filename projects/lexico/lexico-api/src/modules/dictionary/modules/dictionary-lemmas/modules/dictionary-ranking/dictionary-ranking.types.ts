// 🏷️ Types

/** A page row; no id past the end. */
export interface DictionaryPageRow {
  id: null | string;
  latin_score: null | number;
  /** The place of the path answered. */
  path: number;
  score: null | number;
  total: number;
}
