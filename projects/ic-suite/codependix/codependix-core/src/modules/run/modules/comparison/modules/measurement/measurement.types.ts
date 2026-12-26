// 🏷️ Types

import type {
  NxProject,
  NxProjectGraph,
} from "../../../../../neighborhood/neighborhood.types";
import type { BuiltGraphs } from "../../../graph-reader/graph-reader.types";
import type { ResolvedCodependixConfiguration } from "@codependix/input";
import type { MeasuredEdge, MeasuredNode } from "@codependix/interface";

/** What resolving a selection against one checkout reads. */
export interface MatchSelectionArguments {
  readonly configurationPath: string;
  readonly selection: ProjectSelection;
  readonly workingDirectory: string;
}

/** What measuring one checkout reads. */
export interface MeasureArguments {
  /** The configuration file both sides are measured under. */
  readonly configurationPath: string;
  /** The project folders to cover, workspace-relative; none covers all. */
  readonly directories: readonly string[];
  /** This checkout's configuration, for the projects the other lacks. */
  readonly ownConfigurationPath?: string | undefined;
  readonly workingDirectory: string;
}

/** One graph's edges, before its cycles are found. */
export type MeasuredEdges = readonly (MeasuredEdge & {
  readonly source: MeasuredNode;
  readonly target: MeasuredNode;
})[];

/** Everything the graph passes of one measurement share. */
export interface MeasurementContext {
  readonly builtGraphs: BuiltGraphs;
  readonly configuration: ResolvedCodependixConfiguration;
  /** The projects covered. */
  readonly covered: readonly NxProject[];
  readonly graph: NxProjectGraph;
  /** Every project of the workspace. */
  readonly projects: readonly NxProject[];
  readonly workingDirectory: string;
}

/** A project's file import graph, whatever its language. */
export interface ProjectFileGraph {
  readonly edges: readonly {
    readonly source: string;
    readonly target: string;
  }[];
}

/** A comparison's `--projects` and `--tags`, as typed. */
export interface ProjectSelection {
  readonly projects?: string | undefined;
  readonly tags?: string | undefined;
}

/** One selection entry and the project folders it names. */
export interface SelectionMatch {
  readonly entry: string;
  readonly roots: readonly string[];
}
