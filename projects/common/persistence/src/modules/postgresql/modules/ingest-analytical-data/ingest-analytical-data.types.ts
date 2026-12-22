// 🏷️ Types

/** The options the command line hands over, before validation. */
export interface IngestAnalyticalDataCommandOptions {
  readonly dryRun?: boolean;
  readonly environment?: string;
  readonly project?: string;
  readonly replace?: boolean;
  readonly schema?: string;
  readonly table?: string[];
}
