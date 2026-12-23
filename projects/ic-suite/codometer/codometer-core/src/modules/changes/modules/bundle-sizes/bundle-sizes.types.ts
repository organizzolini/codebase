import type { Project } from "../items/modules/projects/projects.types";
import type { ChangeFailures } from "../project-metrics/project-metrics.types";
import type { ProjectMetrics } from "@codometer/interface";

// 🏷️ Types

/** The bundle sizes of every project that has any. */
export interface WeighedProjects {
  failures: ChangeFailures;
  sizes: ProjectMetrics[];
}

/** What `weigh` reads. */
export interface WeighProjectsArguments {
  /** Absolute; undefined with nothing to compare with. */
  baselineDirectory: string | undefined;
  /** The projects of the after side. */
  projects: Project[];
  /** The real repository. */
  root: string;
}
