import type { DataSource } from "typeorm";

// 🏷️ Types

/** What to read. */
export interface PostgresNormalizationSourcePlan {
  /** The running database to read. */
  readonly sourceUri: string;
}

/** The open databases a run reads. */
export interface PostgresNormalizationSources {
  /** Where rows are read. */
  readonly rows: DataSource;

  /** Where the catalog is read. */
  readonly schema: DataSource;
}
