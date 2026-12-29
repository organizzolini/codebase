import type { ProjectReports } from "./modules/project-reports/project-reports.types";
import type {
  ChangeFailure,
  CodometerReport,
  ProjectMetrics,
} from "@codometer/interface";

// 🏷️ Types

/** A report the baseline has. */
export interface SavedReport {
  /** Relative to the baseline's folder. */
  file: string;
  /** Undefined when it is not a codometer report. */
  report: CodometerReport | undefined;
}

/** The bundle sizes of every project that has any. */
export interface WeighedProjects {
  failures: ChangeFailure[];
  sizes: ProjectMetrics[];
}

/** What `weigh` reads. */
export interface WeighProjectsArguments {
  /** Absolute; undefined with nothing to compare with. */
  baselineDirectory: string | undefined;
  /** Each project's reports, in the order to show them. */
  reports: ProjectReports[];
  /** The real repository. */
  root: string;
}
