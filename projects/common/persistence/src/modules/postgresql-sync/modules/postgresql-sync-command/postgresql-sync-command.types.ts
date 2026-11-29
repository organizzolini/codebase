// 🏷️ Types

/** Options the sync commands receive, before they are validated. */
export interface PostgresqlSyncCommandOptions {
  dryRun?: boolean;
  environment?: string;
  mode?: string;
  project?: string;
  table?: string[];
}
