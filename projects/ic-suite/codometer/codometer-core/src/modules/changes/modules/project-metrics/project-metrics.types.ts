import type { Project } from "../items/modules/projects/projects.types";
import type { ChangeSet, Snapshot } from "../snapshots/snapshots.types";
import type {
  ResolvedCodometerChanges,
  ResolvedCodometerConfiguration,
} from "@codometer/input";
import type {
  CodometerChangeReport,
  ProjectMetrics,
} from "@codometer/interface";

// 🏷️ Types

/** What could not be read or measured, under its project. */
export type ChangeFailures = CodometerChangeReport["failures"];

/** What `measure` found, one entry for each touched project. */
export interface MeasuredProjects {
  failures: ChangeFailures;
  metrics: ProjectMetrics[];
}

/** What `measure` reads. */
export interface MeasureProjectsArguments {
  changes: ChangeSet;
  /** The top configuration's path, which measures the repository root. */
  configurationPath: string;
  settings: ResolvedCodometerChanges;
}

/** One side of one project, to be measured. */
export interface MeasureSideArguments {
  changes: ChangeSet;
  configuration: ResolvedCodometerConfiguration;
  /** The project's folder on that side, relative. */
  root: string;
  side: Snapshot;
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
