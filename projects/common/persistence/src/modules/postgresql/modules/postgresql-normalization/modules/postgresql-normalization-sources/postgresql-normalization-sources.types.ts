// 🏷️ Types

import type { PostgresqlClusterEnvironment } from "../../../../../postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.types";
import type { DataSource } from "typeorm";

/** What to close, in reverse order, and the passwords to mask. */
export interface PostgresNormalizationOpened {
  readonly closers: (() => Promise<void>)[];
  readonly passwords: string[];
}

/** What to read: a running database, or the working directory's project. */
export interface PostgresNormalizationSourcePlan {
  /** The project's database in the cluster that holds the rows. */
  readonly environment?: PostgresqlClusterEnvironment;

  /** Where migrations are, a schema built from each. Those of the working directory when absent. */
  readonly migrations?: readonly string[];

  /** Fills the last schema's container with rows. */
  readonly seedCommand?: string;

  /** The running database to read, instead of a project. */
  readonly sourceUri?: string;
}

/** The open databases a run reads. */
export interface PostgresNormalizationSources {
  /** The project whose schema is read, and every non-system one when absent. */
  readonly project?: string;

  /** Where rows are read, absent when there are none to test. */
  readonly rows?: DataSource;

  /** Where the catalog is read, one for each of the migrations. */
  readonly schemas: readonly DataSource[];
}
