// 🏷️ Types

import type { ProjectLimitsLookup } from "@callidescope/configuration";
import type {
  CallableId,
  DeepStackFinding,
  ProjectReport,
  RenderFinding,
  WideCallableFinding,
} from "@callidescope/core";
import type {
  BreadthMeasurement,
  CallGraph,
  CondensedGraph,
  DepthMeasurement,
  DiscoveredCallable,
  EntryPointCollection,
} from "@callidescope/trace";

/** Arguments for scoping a run's findings to each project that produced them. */
export interface BuildProjectReportsArguments {
  readonly breadthMeasurement: BreadthMeasurement;
  readonly callablesById: ReadonlyMap<CallableId, DiscoveredCallable>;
  readonly condensed: CondensedGraph;
  readonly entryPoints: EntryPointCollection;
  readonly fileCountByProject: ReadonlyMap<string, number>;
  readonly graph: CallGraph;
  readonly measurement: DepthMeasurement;
  readonly projectNames: readonly string[];
  readonly renderFindings?: readonly RenderFinding[];
}

/** Arguments for picking the findings a named set of projects owns. */
export interface FindOwnedFindingsArguments {
  readonly limits: ProjectLimitsLookup;
  /** The projects entitled to fail on what they own. */
  readonly projectNames: readonly string[];
  readonly renderFindings?: readonly RenderFinding[];
  readonly reports: readonly ProjectReport[];
}

/** The findings one set of projects owns, each judged by that project. */
export interface OwnedFindings {
  readonly deepStacks: readonly DeepStackFinding[];
  readonly renderFindings?: readonly RenderFinding[];
  readonly wideCallables: readonly WideCallableFinding[];
}
