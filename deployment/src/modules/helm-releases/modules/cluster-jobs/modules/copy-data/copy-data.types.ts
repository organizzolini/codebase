// 🏷️ Types

/** Options `copy-data` receives, before they are validated. */
export interface CopyDataOptions {
  dryRun?: boolean;
  mode?: string;
  project?: string;
  source?: string;
  table?: string[];
  target?: string;
}
