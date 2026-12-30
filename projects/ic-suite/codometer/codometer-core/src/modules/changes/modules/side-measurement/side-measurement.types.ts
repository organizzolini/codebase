import type { CodometerReport } from "@codometer/interface";

// 🏷️ Types

/** A project's report, or why it has none. */
export type SideOutcome = { error: string } | { report: CodometerReport };

/** One project of one side, as the request file names it. */
export interface SideProject {
  /** Where its Python command runs. */
  commandDirectory: string;
  configurationPath: string;
  /** The ignore files to follow, in place of the configuration's own list. */
  excludeFrom: string[];
  /** The folder measured. */
  workingDirectory: string;
}
