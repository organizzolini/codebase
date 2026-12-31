// 🏷️ Types

/** A row of the shared builder's facet: no heading past the end. */
export interface DictionaryFacetRow {
  count: null | number;
  /** The place of the path answered. */
  path: number;
  slug: null | string;
  total: number;
}
