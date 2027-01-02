import type { PostgresNormalizationOutcome } from "../postgresql-normalization-report/postgresql-normalization-report.types";

// 🏷️ Types

/** What a run found. */
export interface PostgresNormalizationAnalysis {
  /** One for each schema of the plan. */
  readonly outcomes: readonly PostgresNormalizationOutcome[];

  /** The project read, if it is one. */
  readonly project?: string | undefined;
}
