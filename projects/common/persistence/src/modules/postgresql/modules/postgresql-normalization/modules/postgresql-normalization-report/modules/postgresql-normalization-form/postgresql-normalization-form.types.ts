import type {
  PostgresNormalizationReportTable,
  PostgresNormalizationScope,
  PostgresNormalizationTable,
  PostgresNormalizationTested,
} from "../../../../postgresql-normalization.types";

// 🏷️ Types

/** All a run knows of one table, each list of it alone. */
export interface PostgresNormalizationEvidence
  extends
    Pick<PostgresNormalizationScope, "candidates">,
    Pick<PostgresNormalizationTested, "findings" | "skipped"> {
  /** The kinds of candidates of which the rows contradict one. */
  readonly refuted: ReadonlySet<string>;

  /** Whether the run read no rows. */
  readonly schemaOnly: boolean;

  readonly table: PostgresNormalizationTable;
}

/** A normal form, or why there is none. */
export type PostgresNormalizationVerdict = Pick<
  PostgresNormalizationReportTable,
  "normalForm" | "unjudged"
>;
