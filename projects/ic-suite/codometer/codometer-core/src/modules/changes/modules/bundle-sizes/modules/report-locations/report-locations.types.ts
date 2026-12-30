import type { ChangeFailure, ReportFailure } from "@codometer/interface";

// 🏷️ Types

/** What `locate` reads. */
export interface LocateReportArguments {
  /** The project's folder. */
  root: string;
  side: ProjectsSide;
}

/** One side's tree, and how its projects are configured. */
export interface ProjectsSide {
  /** Each project's configuration, relative to its folder. */
  configuration: string;
  /** The top configuration's path, for a root without its own. */
  configurationPath: string;
  /** Absolute. */
  directory: string;
  /** Why `configuration` may not be the name this side has, if so. */
  problem: ChangeFailure | undefined;
}

/** Where a project's build leaves its report. */
export interface ReportLocation {
  /** What names the report, absolute; undefined for an unconfigured project. */
  configurationPath: string | undefined;
  /** Relative to the tree, which may not hold it; undefined when unnamed. */
  file: string | undefined;
  /** Why no report is named; with a `project` when the side's problem. */
  problem:
    | (Partial<Pick<ChangeFailure, "project">> &
        Pick<ReportFailure, "reason" | "subject">)
    | undefined;
}
