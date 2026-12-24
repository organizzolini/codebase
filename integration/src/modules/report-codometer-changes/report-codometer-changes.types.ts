// 🏷️ Types

/** Whether a baseline could be fetched, and the run it came from. */
export type CodometerBaseline =
  | {
      kind: "found";
      /** The run page the baseline was downloaded from. */
      url: string;
    }
  | {
      kind: "none";
      line: string;
    };

/** What `codometer compare` is run with. */
export interface CodometerComparison {
  baseline: CodometerBaseline;
  /** The description as read before measuring. */
  body: string;
  /** The file the section is written to. */
  bodyFile: string;
  pullRequest: string;
}

/** Lines to print, and the exit code to end with. */
export interface ReportCodometerChangesOutcome {
  exitCode: number;
  lines: string[];
}
