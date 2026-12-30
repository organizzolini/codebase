// 🏷️ Types

/** Options `promote-data` receives, before they are validated. */
export interface PromoteDataOptions {
  dryRun?: boolean;
  mode?: string;
  project?: string;
  table?: string[];
}
