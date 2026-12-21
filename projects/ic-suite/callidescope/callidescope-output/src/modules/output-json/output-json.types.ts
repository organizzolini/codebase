// 🏷️ Types

import type { CallGraphResult } from "@callidescope/interface";

/** Arguments for rendering the JSON report. */
export interface BuildReportArguments {
  readonly destination: ResolvedJsonDestination;
  readonly result: CallGraphResult;
}

/** A JSON destination, with the fields this package reads. */
export interface ResolvedJsonDestination {
  readonly indentation: number;
  readonly path: string;
}

/** Arguments for syncing the configured JSON destination. */
export interface SyncJsonArguments extends BuildReportArguments {
  readonly check: boolean;
}
