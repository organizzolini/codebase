// 🏷️ Types

import type {
  InstanceScore,
  ValidationFileResult,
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
  /** Failing files, already grouped by `PluginService` or `FilesService`. */
  readonly fileResults: ReportFileResult[];
  /**
   * Per-instance scores to summarize above the findings. Perfect scores are left
   * out, so the imperfect ones stay visible.
   */
  readonly scores?: InstanceScore[];
  /**
   * Run-level figures printed as the summary's last line. Absent, the summary
   * has no total line.
   */
  readonly total?: ReportTotal;
  /**
   * Directory absolute paths are made relative to, keeping reports readable and
   * machine-independent. Passed in, as this package has no workspace awareness.
   */
  readonly workingDirectory: string;
}

/** A failing file, with the figures its report heading prints. */
export interface ReportFileResult extends ValidationFileResult {
  /** Combined weight of the findings this file reports. */
  readonly failedWeight: number;
  /** Share of the file's requirements it honoured, from 0 to 1. */
  readonly score: number;
}

/** Run-level figures, summed by the host across every scored instance. */
export interface ReportTotal {
  readonly failedWeight: number;
  readonly score: number;
  readonly totalWeight: number;
}
