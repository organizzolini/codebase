// 🏷️ Types

/** A row of the shared builder's facet: no heading past the end. */
export interface LibraryFacetRow {
  readonly count: null | number;
  /** The place of the path answered. */
  readonly path: number;
  /** Each metric's number and each property's values, by slug. */
  readonly [column: string]: null | number | string | string[];
  readonly slug: null | string;
  readonly total: number;
}
