import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationForeignKey,
  PostgresNormalizationSkip,
} from "../../postgresql-normalization.types";

// 🏷️ Types

/** What `PostgresqlNormalizationCandidatesService.list` returns. */
export interface PostgresNormalizationCandidates {
  readonly candidates: PostgresNormalizationCandidate[];
  readonly skipped: PostgresNormalizationSkip[];
}

/** Foreign keys followed one after another from a table. */
export interface PostgresNormalizationRoute {
  /** The table the last key points to. */
  readonly end: string;

  /** The tables before `end`, the first one included. */
  readonly passed: string[];

  readonly path: PostgresNormalizationForeignKey[];
}
