// 🏷️ Types

/** What a facet reads of the entities its headings stand for. */
export interface PropertiesSql {
  /** The result's columns, one a property, over `"described"` as `p`. */
  readonly columns: readonly string[];

  /** `"described"`: a relation's headings, each with its entity's columns. */
  readonly describe: (headings: string) => string;

  /** `"described"`'s column to order by, for each property sorted by. */
  readonly keys: ReadonlyMap<string, string>;

  /** The columns `"described"` adds to the headings. */
  readonly names: readonly string[];
}
