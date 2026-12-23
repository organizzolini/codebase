// 🏷️ Types

/** What `postgresql-seed` was passed. */
export interface PostgresqlSeedCommandOptions {
  end?: string;
  filter?: string[];
  ingest?: boolean;
  maximum?: string;
  project?: string;
  start?: string;
  table?: string[];
}

/** A seed whose every option is valid. */
export interface PostgresqlSeedPlan {
  /** Each `<table>=<condition>`, its placeholders filled. */
  filters: readonly string[];
  /** Copy the rows into the analytical tables afterwards. */
  ingest: boolean;
  /** The days the filters cover, to name in a failure. */
  period: string | undefined;
  /** The Nx database project. */
  project: string;
  /** Where the rows come from, or nothing to load. */
  source: "production" | undefined;
  /** The tables to sync; empty is every table. */
  tables: readonly string[];
}
