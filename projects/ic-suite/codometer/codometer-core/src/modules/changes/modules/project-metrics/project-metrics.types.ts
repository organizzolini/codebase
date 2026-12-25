import type { Project } from "../projects/projects.types";
import type { SideProject } from "../side-measurement/side-measurement.types";
import type { Branch } from "@codebase/processes";
import type { ResolvedCodometerChanges } from "@codometer/input";
import type {
  ChangeFailure,
  CodometerReport,
  ProjectMetrics,
} from "@codometer/interface";

// 🏷️ Types

/** What measuring found, one entry for each touched project. */
export interface MeasuredProjects {
  failures: ChangeFailure[];
  metrics: ProjectMetrics[];
}

/** What `prepare` reads. */
export interface MeasureProjectsArguments {
  branch: Branch;
  /** The top configuration's path, which measures the repository root. */
  configurationPath: string;
  settings: ResolvedCodometerChanges;
}

/** A touched project, and how to measure it. */
export interface PreparedProject {
  /** What each side measures, or why it cannot. */
  sides: Error | { after: SideProject; before: SideProject | undefined };
  /** What is left unread on both sides. */
  skipped: ChangeFailure[];
  target: ProjectTarget;
}

/** What measuring a project gave: each side's report, or why none. */
export interface ProjectOutcome {
  measured: {
    after: CodometerReport | undefined;
    before?: CodometerReport | undefined;
    /** The before side's when `after` is there, else the project's. */
    error?: unknown;
  };
  skipped: ChangeFailure[];
  target: ProjectTarget;
}

/** A project of the after side, and where it was before. */
export interface ProjectPair {
  after: Project;
  /** Undefined for a new project. */
  before: string | undefined;
}

/** One project to measure on both sides. */
export interface ProjectTarget {
  /** Its folder before, relative; undefined for a new project. */
  before: string | undefined;
  configurationPath: string;
  name: string;
  /** Its folder now, relative. */
  root: string;
}
