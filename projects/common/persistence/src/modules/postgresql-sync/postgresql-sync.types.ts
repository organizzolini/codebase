// 🏷️ Types

/** Options `postgresql-sync` receives, before they are validated. */
export interface PostgresqlSyncCommandOptions {
  dryRun?: boolean;
  filter?: string[];
  mode?: string;
  project?: string;
  refreshViews?: boolean;
  source?: string;
  table?: string[];
  target?: string;
}
