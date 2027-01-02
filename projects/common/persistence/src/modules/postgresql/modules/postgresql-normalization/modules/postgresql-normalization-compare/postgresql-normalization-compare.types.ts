import type { PostgresqlClusterEnvironment } from "../../../../../postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.types";

// 🏷️ Types

/** The two sides to compare. */
export interface PostgresNormalizationReferences {
  /** The ref the branch left; origin's default branch, else `main`, when undefined. */
  readonly base?: string | undefined;

  /** The ref compared; the working tree when undefined. */
  readonly head?: string | undefined;
}

/** The command's flags, as typed. */
export interface PostgresqlNormalizationCompareOptions extends PostgresNormalizationReferences {
  readonly environment?: PostgresqlClusterEnvironment;
  readonly output?: string;
  readonly seedCommand?: string;
}
