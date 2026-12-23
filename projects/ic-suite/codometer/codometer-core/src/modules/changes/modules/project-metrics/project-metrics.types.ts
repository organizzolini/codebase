import type {
  MeasureArguments,
  MeasurementResult,
} from "../../../measure/measure.types";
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

/** What measuring found, one entry for each touched project. */
export interface MeasuredProjects {
  failures: ChangeFailures;
  metrics: ProjectMetrics[];
}

/** What `prepare` reads. */
export interface MeasureProjectsArguments {
  changes: ChangeSet;
  /** The top configuration's path, which measures the repository root. */
  configurationPath: string;
  settings: ResolvedCodometerChanges;
}

/** A touched project, and how to measure it. */
export interface PreparedProject {
  /** Why it cannot be measured, else the measurement of each side. */
  sides:
    | Error
    | { after: MeasureArguments; before: MeasureArguments | undefined };
  /** What is left unread on both sides. */
  skipped: ChangeFailures;
  target: ProjectTarget;
}

/** What measuring one project gave: a measurement of each side, or what was thrown. */
export interface ProjectOutcome {
  measured: {
    after: MeasurementResult | undefined;
    before?: MeasurementResult | undefined;
    /** Thrown by the before side when `after` is there, else by the project. */
    error?: unknown;
  };
  skipped: ChangeFailures;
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

/** One side of one project, to be measured. */
export interface SideArguments {
  changes: ChangeSet;
  configuration: ResolvedCodometerConfiguration;
  /** The project's folder on that side, relative. */
  root: string;
  side: Snapshot;
  target: ProjectTarget;
}
