import type { ReportLocation } from "./modules/report-locations/report-locations.types";
import type { ChangeFailure, ProjectMetrics } from "@codometer/interface";

// 🏷️ Types

/** The bundle sizes of every project that has any. */
export interface WeighedProjects {
  failures: ChangeFailure[];
  sizes: ProjectMetrics[];
}

/** What `weigh` reads. */
export interface WeighProjectsArguments {
  /** Absolute; undefined with nothing to compare with. */
  baselineDirectory: string | undefined;
  /** Each project's report, in the order to show them. */
  locations: ReportLocation[];
  /** The real repository. */
  root: string;
}
