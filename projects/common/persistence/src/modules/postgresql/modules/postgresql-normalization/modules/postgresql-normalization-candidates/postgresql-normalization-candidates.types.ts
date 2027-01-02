import type { PostgresNormalizationScope } from "../../postgresql-normalization.types";

// 🏷️ Types

/** What `PostgresqlNormalizationCandidatesService.list` returns. */
export type PostgresNormalizationCandidates = Pick<
  PostgresNormalizationScope,
  "candidates" | "skipped"
>;
