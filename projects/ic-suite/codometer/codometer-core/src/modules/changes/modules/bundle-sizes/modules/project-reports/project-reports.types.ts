import type { ReportLocation } from "../report-locations/report-locations.types";
import type { Branch } from "@codebase/processes";
import type { ResolvedCodometerChanges } from "@codometer/input";

// 🏷️ Types

/** What `list` reads. */
export interface ListProjectReportsArguments {
  /** Absolute; where the reports were matters only if this holds any. */
  baselineDirectory: string | undefined;
  branch: Branch;
  /** The top configuration's path. */
  configurationPath: string;
  /** The folder of the one project to find; all when undefined. */
  only: string | undefined;
  /** The name of the project at the root. */
  rootName: string;
  settings: ResolvedCodometerChanges;
  /** The folders of the projects the branch touched. */
  touched: ReadonlySet<string>;
}

/** One project's reports. */
export interface ProjectReports {
  after: ReportLocation;
  /** Where it was before, the same unless the branch moved it. */
  before: ReportLocation;
  isTouched: boolean;
  project: string;
}
