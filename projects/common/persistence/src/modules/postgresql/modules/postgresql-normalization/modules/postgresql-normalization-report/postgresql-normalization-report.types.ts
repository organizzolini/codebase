import type {
  PostgresNormalizationScope,
  PostgresNormalizationTested,
} from "../../postgresql-normalization.types";

// 🏷️ Types

/** What a run found. */
export interface PostgresNormalizationAnalysis {
  /** One for each schema of the plan. */
  readonly outcomes: readonly PostgresNormalizationOutcome[];

  /** The project read, if it is one. */
  readonly project?: string | undefined;
}

/** What a run read and found, to report. */
export interface PostgresNormalizationOutcome
  extends
    Pick<PostgresNormalizationScope, "candidates">,
    PostgresNormalizationTested {
  /** Whether no rows were read. */
  readonly schemaOnly: boolean;
}
