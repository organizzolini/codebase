// 🏷️ Types

import type {
  InstanceScore,
  RunTotal,
  ScoredFileResult,
} from "@conformetry/interface";

/** Arguments for rendering one instance/template location line. */
export interface FormatLocationArguments {
  readonly column: number | undefined;
  readonly jsonPath: string | undefined;
  readonly line: number | undefined;
  readonly prefix: string;
}

/** Arguments for rendering a full validation report. */
export interface FormatReportArguments {
  /** Failing files, with the failed weight and score the host computed for each. */
  readonly fileResults: ScoredFileResult[];
  /**
   * Per-instance scores to summarize above the findings. Perfect scores are left
   * out, so the imperfect ones stay visible.
   */
  readonly scores?: InstanceScore[];
  /** Run-level figures printed as the summary's last line. */
  readonly total: RunTotal;
  /**
   * Directory absolute paths are made relative to, keeping reports readable and
   * machine-independent. Passed in, as this package has no workspace awareness.
   */
  readonly workingDirectory: string;
}
