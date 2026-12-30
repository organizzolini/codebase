// 🏷️ Types

/** How one attribute is stored, as terms over a row. */
export type LibraryColumn =
  | {
      /** The last year, null when unknown. */
      readonly end: string;
      readonly kind: "years";
      /** The first year, null when unknown. */
      readonly start: string;
    }
  | {
      readonly kind: "category";
      /** The value's slug, null for none. */
      readonly slug: string;
      /** Text that orders the values. */
      readonly sort: string;
    }
  | {
      readonly kind: "number";
      readonly sql: string;
    }
  | {
      readonly kind: "search";
      /** Every term searched, each on its own. */
      readonly terms: readonly string[];
    }
  | {
      readonly kind: "text";
      /** Text that orders the values. */
      readonly sort: string;
      readonly sql: string;
    };

/** What an attribute's headings stand for. */
export interface LibraryEntity {
  /** Each property's storage, by its slug. */
  readonly columns: ReadonlyMap<string, LibraryColumn>;
  readonly table: "authors" | "works";
}
