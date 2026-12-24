// 🏷️ Types

import type { PostgresUriConnection } from "../../../postgresql-utilities/postgresql-utilities.types";

/** Which materialized views to refresh, and what was written under them. */
export interface PostgresqlRefreshOptions {
  /** The target, as its owner. */
  readonly connection: PostgresUriConnection;

  /** Only list the views. */
  readonly dryRun: boolean;

  readonly schema: string;

  /** The qualified tables the sync wrote. */
  readonly tables: readonly string[];
}
