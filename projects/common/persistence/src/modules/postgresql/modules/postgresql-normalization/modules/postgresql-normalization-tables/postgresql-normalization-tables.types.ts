import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationFinding,
  PostgresNormalizationSkip,
} from "../../postgresql-normalization.types";
import type {
  PostgresNormalizationQuery,
  PostgresNormalizationSource,
} from "./modules/postgresql-normalization-query/postgresql-normalization-query.types";

// 🏷️ Types

/** How far a run is, its times in milliseconds. */
export interface PostgresNormalizationProgress {
  done: number;

  /** When progress was last said. */
  reported: number;

  readonly start: number;
  readonly total: number;
}

/** What came of one table, read or not. */
export type PostgresNormalizationTableOutcome = Pick<
  PostgresNormalizationTableTest,
  "findings" | "refuted" | "skipped" | "table"
> & { readonly source: Pick<PostgresNormalizationSource, "tableRows"> };

/** One table under test, its rows counted. */
export interface PostgresNormalizationTableTest {
  /** This table's alone. */
  readonly candidates: readonly PostgresNormalizationCandidate[];

  /** Filled as the tests run, so a timeout keeps what was found. */
  readonly findings: PostgresNormalizationFinding[];

  readonly query: PostgresNormalizationQuery;

  /** Kinds of candidates of which the rows contradict one. */
  readonly refuted: Set<PostgresNormalizationCandidate["kind"]>;

  readonly skipped: PostgresNormalizationSkip[];
  readonly source: PostgresNormalizationSource;
  readonly table: string;
}
