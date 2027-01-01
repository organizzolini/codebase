import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationSkip,
} from "../../postgresql-normalization.types";

// 🏷️ Types

/** What `PostgresqlNormalizationCandidatesService.list` returns. */
export interface PostgresNormalizationCandidates {
  readonly candidates: PostgresNormalizationCandidate[];
  readonly skipped: PostgresNormalizationSkip[];
}
