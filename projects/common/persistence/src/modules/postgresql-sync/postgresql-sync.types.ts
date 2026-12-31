// 🏷️ Types

/** Options `postgresql-sync` receives, before they are validated. */
export interface PostgresqlSyncCommandOptions {
  direct?: boolean;
  dryRun?: boolean;
  filter?: string[];
  mode?: string;
  project?: string;
  refreshViews?: boolean;
  source?: string;
  table?: string[];
  target?: string;
}
