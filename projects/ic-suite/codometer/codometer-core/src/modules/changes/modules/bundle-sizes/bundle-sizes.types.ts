import type { Project } from "../projects/projects.types";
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
  /** The folder of the one project to weigh; every project when undefined. */
  only?: string | undefined;
  /** The projects of the after side. */
  projects: Project[];
  /** The real repository. */
  root: string;
}
