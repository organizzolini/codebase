import type { PostgresNormalizationFinding } from "../../../../postgresql-normalization.types";

// 🏷️ Types

/** A table's findings of one certainty. */
export interface PostgresNormalizationPart {
  readonly findings: PostgresNormalizationFinding[];
  readonly title: string;
}
