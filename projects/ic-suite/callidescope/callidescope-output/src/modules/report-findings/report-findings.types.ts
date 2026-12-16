// 🏷️ Types

import type { CallGraphResult } from "@callidescope/interface";

/** Arguments accepted when weighing what a run found. */
export interface ReportFindingsArguments {
  readonly mode: RunMode;
  readonly result: CallGraphResult;
  /**
   * Destinations found not to hold the current report. Only ever non-empty
   * when the run was comparing, since nothing else reads a destination.
   */
  readonly stalePaths: readonly string[];
}

/** The checks a run was asked for, as the findings are weighed. */
interface RunMode {
  readonly checksBreadth: boolean;
  readonly checksComponentBreadth: boolean;
  readonly checksComponentDepth: boolean;
  readonly checksDepth: boolean;
  readonly checksDomBreadth: boolean;
  readonly checksDomDepth: boolean;
  readonly checksReports: boolean;
}
