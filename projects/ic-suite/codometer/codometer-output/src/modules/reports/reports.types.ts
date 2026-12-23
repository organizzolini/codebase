// 🏷️ Types

/** Arguments for finding the reports on both sides. */
export interface FindReportsArguments {
  baselineDirectory: string | undefined;
  workingDirectory: string;
}

/** Where one project's two reports would be, whether or not either exists. */
export interface ReportLocation {
  afterPath: string;
  /** Undefined when there is no baseline to compare with. */
  beforePath: string | undefined;
  project: string;
}
