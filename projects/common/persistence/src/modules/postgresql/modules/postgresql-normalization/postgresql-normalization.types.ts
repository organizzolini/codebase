// 🏷️ Types

/** What was read of a database's schemas. */
export interface PostgresNormalizationCatalog {
  readonly skipped: PostgresNormalizationSkip[];
  readonly tables: PostgresNormalizationTable[];
}

/** One column of a table. */
export interface PostgresNormalizationColumn {
  readonly comment?: string;

  /** Whether Postgres computes the value. */
  readonly generated: boolean;

  readonly name: string;

  readonly nullable: boolean;

  /** The type as `format_type` spells it. */
  readonly type: string;
}

/** A foreign key, its columns paired by position. */
export interface PostgresNormalizationForeignKey {
  readonly columns: string[];
  readonly referencedColumns: string[];

  /** Schema-qualified. */
  readonly referencedTable: string;
}

/** Something left untested, and why. */
export interface PostgresNormalizationSkip {
  /** The columns concerned, when not the whole table. */
  readonly columns?: string[];

  readonly reason: string;

  /** Schema-qualified. */
  readonly table: string;
}

/** A table the login can read. */
export interface PostgresNormalizationTable {
  readonly columns: PostgresNormalizationColumn[];

  /** The planner's count, zero before the first analyze. */
  readonly estimatedRows: number;

  readonly foreignKeys: PostgresNormalizationForeignKey[];

  /** Schema-qualified and unquoted. */
  readonly name: string;

  readonly primaryKey?: string[];

  /** Every key that tells rows apart, the primary key included. */
  readonly uniqueKeys: string[][];
}
