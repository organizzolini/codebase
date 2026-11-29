// 🏷️ Types

import type { PostgresUriConnection } from "../postgresql-utilities/postgresql-utilities.types";
import type { PostgresConnection } from "../postgresql/postgresql.types";
import type {
  PostgresqlClusterEnvironment,
  PostgresqlPortForward,
} from "./modules/postgresql-port-forward/postgresql-port-forward.types";

/** Which way data moves: `pull` brings the cluster's down, `push` sends the local database's up. */
export type PostgresqlSyncDirection = "pull" | "push";

/** How a sync's two ends read in the log. */
export interface PostgresqlSyncLabels {
  readonly source: string;
  readonly target: string;
}

/**
 * `merge` inserts the rows the target lacks and updates the ones it has,
 * deleting nothing. `replace` drops the tables and creates them again from the
 * source's definitions and rows.
 */
export type PostgresqlSyncMode = "merge" | "replace";

/** A validated sync: what moves, which way, and how. */
export interface PostgresqlSyncPlan {
  readonly direction: PostgresqlSyncDirection;

  /** Do everything but the writes, and say what they would be. */
  readonly dryRun: boolean;

  /** Which of the project's cluster databases is the other end. */
  readonly environment: PostgresqlClusterEnvironment;

  /** The local database, from the project's `<PROJECT>_POSTGRES_*` variables. */
  readonly local: PostgresConnection;

  readonly mode: PostgresqlSyncMode;

  /** The project whose database is synced. */
  readonly project: string;

  /**
   * The tables to sync, qualified or in the local schema; every table of the
   * schema but the migrations table when not given.
   */
  readonly tables?: readonly string[] | undefined;
}

/** A sync's open forward, and the two ends it connects. */
export interface PostgresqlSyncSession {
  readonly forward: PostgresqlPortForward;
  readonly labels: PostgresqlSyncLabels;
  readonly source: PostgresUriConnection;
  readonly target: PostgresUriConnection;
}

/** What moves, which way: the plan, its tables, both ends, and how they read in the log. */
export interface PostgresqlSyncTransfer {
  readonly labels: PostgresqlSyncLabels;
  readonly plan: PostgresqlSyncPlan;
  readonly source: PostgresUriConnection;
  readonly tables: readonly string[];
  readonly target: PostgresUriConnection;
}
