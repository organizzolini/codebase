// 🏷️ Types

/** A row of the shared builder's page: no slug past the end. */
export interface LibraryTextsRow {
  /** The place of the path answered. */
  readonly path: number;
  /** Each term of an attribute, and each property's values, by name. */
  readonly [column: string]: null | number | string | string[];
  readonly slug: null | string;
  readonly title: null | string;
  readonly total: number;
}
