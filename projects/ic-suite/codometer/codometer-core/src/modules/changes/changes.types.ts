import type { Classification } from "./modules/classification/classification.types";
import type { ProjectOutcome } from "./modules/project-metrics/project-metrics.types";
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
  outcomes: ProjectOutcome[];
  settings: ResolvedCodometerChanges;
}

/** A change report, and the change types it was made from. */
export interface BranchReport {
  report: CodometerChangeReport;
  types: ResolvedCodometerChangeType[];
}

/** What `report` reads. */
export interface ReportChangesArguments {
  /** The ref the branch left: `main`, else `origin/main`, when undefined. */
  base?: string | undefined;
  /** Holds the reports of an earlier build, for bundle sizes; undefined without one. */
  baselineDirectory: string | undefined;
  /** The configuration that declares `changes`. */
  configurationPath: string;
  /** The ref of the after side; the working tree when undefined. */
  head: string | undefined;
  /** Any folder of the repository. */
  workingDirectory: string;
}
