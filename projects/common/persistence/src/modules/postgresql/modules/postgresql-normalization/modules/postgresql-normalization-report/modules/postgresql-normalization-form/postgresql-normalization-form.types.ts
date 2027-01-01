import type {
  PostgresNormalizationFinding,
  PostgresNormalizationForm,
  PostgresNormalizationReportTable,
  PostgresNormalizationSkip,
  PostgresNormalizationTable,
} from "../../../../postgresql-normalization.types";

// 🏷️ Types

/** The normal form left once one rule is broken. */
export type PostgresNormalizationBrokenForm = Exclude<
  PostgresNormalizationForm,
  "4NF"
>;

/** All a run knows of one table. */
export interface PostgresNormalizationEvidence {
  /** This table's alone. */
  readonly findings: readonly PostgresNormalizationFinding[];

  /** Whether the run read no rows. */
  readonly schemaOnly: boolean;

  /** This table's alone. */
  readonly skipped: readonly PostgresNormalizationSkip[];

  readonly table: PostgresNormalizationTable;

  /** Whether no dependency or lists were found or refuted. */
  readonly undecided: boolean;
}

/** A normal form, or why there is none. */
export type PostgresNormalizationVerdict = Pick<
  PostgresNormalizationReportTable,
  "normalForm" | "unjudged"
>;
