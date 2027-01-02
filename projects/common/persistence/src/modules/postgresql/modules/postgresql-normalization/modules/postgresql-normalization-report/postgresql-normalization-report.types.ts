import type {
  PostgresNormalizationScope,
  PostgresNormalizationTested,
} from "../../postgresql-normalization.types";

// 🏷️ Types

/** What a run read and found, to report. */
export interface PostgresNormalizationOutcome
  extends
    Pick<PostgresNormalizationScope, "candidates">,
    PostgresNormalizationTested {
  /** Whether no rows were read. */
  readonly schemaOnly: boolean;
}
