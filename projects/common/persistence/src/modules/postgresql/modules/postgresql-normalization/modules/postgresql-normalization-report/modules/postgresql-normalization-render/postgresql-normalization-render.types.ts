import type { PostgresNormalizationReportTable } from "../../../../postgresql-normalization.types";

// 🏷️ Types

/** A table's findings of one certainty, in words. */
export interface PostgresNormalizationPart {
  /** One per fact, the largest first. */
  readonly sentences: string[];

  readonly title: string;
}

/** A table, and what was found in it. */
export interface PostgresNormalizationSection {
  /** The surest first, none of them empty. */
  readonly parts: PostgresNormalizationPart[];

  readonly table: PostgresNormalizationReportTable;
}
