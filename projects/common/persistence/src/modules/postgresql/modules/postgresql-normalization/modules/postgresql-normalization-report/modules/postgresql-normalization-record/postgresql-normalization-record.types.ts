import type { PostgresNormalizationFinding } from "../../../../postgresql-normalization.types";

// 🏷️ Types

/** What changed since a report was recorded. */
export interface PostgresNormalizationRecordComparison {
  /** Recorded findings that this run shows to be over. */
  readonly gone: PostgresNormalizationFinding[];

  /** Findings not recorded, or only suspected then. */
  readonly new: PostgresNormalizationFinding[];
}
