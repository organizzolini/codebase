import type { Classification } from "./modules/classification/classification.types";
import type { ProjectOutcome } from "./modules/project-metrics/project-metrics.types";
import type { FilePaths } from "./modules/projects/projects.types";
import type { Branch } from "@codebase/processes";
import type {
  ResolvedCodometerChanges,
  ResolvedCodometerChangeType,
} from "@codometer/input";
import type { CodometerChangeReport } from "@codometer/interface";

// 🏷️ Types

/** What the report is made of. */
export interface AssembleReportArguments {
  args: ReportChangesArguments;
  branch: Branch;
  classified: Classification;
  /** The top configuration's path. */
  configurationPath: string;
  outcomes: ProjectOutcome[];
  /** The one project's folder; every project when undefined. */
  project: string | undefined;
  /** The name of the project at the root. */
  rootName: string;
  settings: ResolvedCodometerChanges;
}

/** A change report, and the change types it was made from. */
export interface BranchReport {
  report: CodometerChangeReport;
  types: ResolvedCodometerChangeType[];
}

/** What `report` reads. */
export interface ReportChangesArguments {
  /** The ref the branch left; origin's default, else `main`, when undefined. */
  base?: string | undefined;
  /** Holds the reports of an earlier build, for bundle sizes; undefined without one. */
  baselineDirectory: string | undefined;
  /** The configuration that declares `changes`. */
  configurationPath: string;
  /** The ref of the after side; the working tree when undefined. */
  head: string | undefined;
  /** The one project to report, its folder now or before relative to `workingDirectory`; all when undefined. */
  project?: string | undefined;
  /** Any folder of the repository. */
  workingDirectory: string;
}

/** What narrows a report to one project. */
export interface ReportScope {
  /** Both sides' changed paths. */
  changedPaths: string[];
  /** Whether a changed file belongs to it; all do when undefined. */
  holds: ((file: FilePaths) => boolean) | undefined;
  /** The project's folder in the tree; every project when undefined. */
  project: string | undefined;
  /** The name of the project at the root. */
  rootName: string;
}
