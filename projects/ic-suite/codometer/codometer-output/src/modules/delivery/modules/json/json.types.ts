// 🏷️ Types

/** Arguments accepted when rendering a report as JSON. */
export interface RenderReportArguments<Report> {
  indentation: number;
  report: Report;
}

/** A JSON output destination, resolved for this run. */
export interface ResolvedJsonDestination {
  custom: readonly { label: string }[];
  indentation: number;
  path: string;
}

/** Arguments accepted when syncing a JSON file with a report. */
export interface SyncJsonArguments<Report> {
  check: boolean;
  indentation: number;
  path: string;
  report: Report;
}
