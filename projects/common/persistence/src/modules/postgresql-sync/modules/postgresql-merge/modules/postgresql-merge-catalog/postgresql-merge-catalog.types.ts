// 🏷️ Types

/** One row of the column catalog read. */
export interface PostgresMergeColumnRow {
  /** Whether the column is one the rows are matched on. */
  readonly match_key: boolean;

  readonly name: string;

  /** Whether the column accepts NULL. */
  readonly nullable: boolean;

  /** Whether the column is part of the primary key. */
  readonly primary_key: boolean;
}
