// 🏷️ Types

import type { PostgresUriConnection } from "../../../postgresql-utilities/postgresql-utilities.types";
import type { PostgresConnection } from "../../../postgresql/postgresql.types";
import type {
  PostgresqlClusterEnvironment,
  PostgresqlPortForward,
} from "../postgresql-port-forward/postgresql-port-forward.types";

/** The local database, or one of the project's databases in the cluster. */
export type PostgresqlTransferEndpoint = "local" | PostgresqlClusterEnvironment;

/** How a transfer's two ends read in the log. */
export interface PostgresqlTransferLabels {
  readonly source: string;
  readonly target: string;
}

/** `merge` never deletes; `replace` drops and recreates the tables. */
export type PostgresqlTransferMode = "merge" | "replace";

/** A validated transfer: which tables move, from where to where, and how. */
export interface PostgresqlTransferPlan {
  /** Reach the cluster's databases as `local` does its own, with no forward. */
  readonly direct: boolean;

  /** Do everything but the writes, and say what they would be. */
  readonly dryRun: boolean;

  /** A SQL condition per qualified table, limiting the rows copied. */
  readonly filters: ReadonlyMap<string, string>;

  /** The local database, from the project's `<PROJECT>_POSTGRES_*` variables. */
  readonly local: PostgresConnection;

  readonly mode: PostgresqlTransferMode;

  /** The project whose databases are synced. */
  readonly project: string;

  /** Refresh the target schema's materialized views afterwards. */
  readonly refreshViews: boolean;

  /** Where the tables are read from. */
  readonly source: PostgresqlTransferEndpoint;

  /**
   * The tables to sync, qualified or in the local schema; every table of the
   * schema but the migrations and typeorm_metadata tables when not given.
   */
  readonly tables?: readonly string[] | undefined;

  /** Where the tables are written to; never the source. */
  readonly target: PostgresqlTransferEndpoint;
}

/** A transfer's open forward, and the two ends it connects. */
export interface PostgresqlTransferSession {
  readonly forward: PostgresqlPortForward;
  readonly labels: PostgresqlTransferLabels;
  readonly source: PostgresUriConnection;
  readonly target: PostgresUriConnection;
}

/** The plan, its tables, and both ends with their log labels. */
export interface PostgresqlTransferWork {
  readonly labels: PostgresqlTransferLabels;
  readonly plan: PostgresqlTransferPlan;
  readonly source: PostgresUriConnection;
  readonly tables: readonly string[];
  readonly target: PostgresUriConnection;
}
