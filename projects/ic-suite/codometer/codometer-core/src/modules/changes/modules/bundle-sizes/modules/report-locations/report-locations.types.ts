import type { Project } from "../../../projects/projects.types";
import type { ChangeFailure } from "@codometer/interface";

// 🏷️ Types

/** What `list` reads. */
export interface ListReportLocationsArguments {
  /** Each project's configuration, relative to its folder. */
  configuration: string;
  /** The top configuration's path, for a root without its own. */
  configurationPath: string;
  /** The folder of the one project to find; all when undefined. */
  only: string | undefined;
  /** The projects of the after side. */
  projects: Project[];
  /** The real repository. */
  root: string;
  /** The name of the project at the root. */
  rootName: string;
}

/** Where a project's build leaves its report. */
export interface ReportLocation {
  /** Relative to the repository, which may not hold it. */
  file: string;
  project: string;
  /** The project's folder. */
  root: string;
}

/** The reports projects configure, and the configurations nobody could read. */
export interface ReportLocations {
  failures: ChangeFailure[];
  locations: ReportLocation[];
}
