import type { PostgresNormalizationReportTable } from "../../../../postgresql-normalization.types";

// 🏷️ Types

/** A table's findings of one certainty. */
export interface PostgresNormalizationPart {
  /** One row per fact, the largest first: the fact, and how much it repeats. */
  readonly facts: string[][];

  /** How sure they are, such as `Fully`. */
  readonly name: string;
}

/** A table, and what was found in it. */
export interface PostgresNormalizationSection {
  /** The surest first, none of them empty. */
  readonly parts: PostgresNormalizationPart[];

  readonly table: PostgresNormalizationReportTable;
}
