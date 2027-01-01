// 🏷️ Types

import type { PostgresqlClusterEnvironment } from "../../../../../postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.types";
import type { DataSource } from "typeorm";

/** Open rows, and how to let go of them. */
export interface PostgresNormalizationRows {
  readonly close: () => Promise<void>;
  readonly rows: DataSource;
}

/** Which database gives the schema, and which the rows. */
export interface PostgresNormalizationSourcePlan {
  /** The project's database in the cluster that holds the rows. */
  readonly environment?: PostgresqlClusterEnvironment;

  /** Extensions the project's migrations need, such as `vector`. */
  readonly extensions: string[];

  /** The project whose migrations build the schema, instead of `sourceUri`. */
  readonly project?: string;

  /** Whether no rows are wanted, so that none are seeded. */
  readonly schemaOnly: boolean;

  /** Fills the project's container with rows. */
  readonly seedCommand?: string;

  /** The running database to read, instead of `project`. */
  readonly sourceUri?: string;
}

/** The open databases a run reads. */
export interface PostgresNormalizationSources {
  /** Disconnects, and stops what was started. */
  readonly close: () => Promise<void>;

  /** An error again, without a password or what a driver attached. */
  readonly maskError: (error: unknown) => Error;

  /** Where rows are read, absent when there are none to test. */
  readonly rows?: DataSource;

  /** Where the catalog is read. */
  readonly schema: DataSource;
}
