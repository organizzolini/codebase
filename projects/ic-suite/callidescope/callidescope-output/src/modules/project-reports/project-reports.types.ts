// 🏷️ Types

import type { ProjectLimitsLookup } from "@callidescope/configuration";
import type {
  CallableId,
  DeepStackFinding,
  ProjectReport,
  ReactResult,
  WideCallableFinding,
} from "@callidescope/interface";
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
  readonly reactResults?: readonly ReactResult[];
}

/** Arguments for picking the findings a named set of projects owns. */
export interface FindOwnedFindingsArguments {
  readonly limits: ProjectLimitsLookup;
  /** The projects entitled to fail on what they own. */
  readonly projectNames: readonly string[];
  readonly reactResults?: readonly ReactResult[];
  readonly reports: readonly ProjectReport[];
}

/** The findings one set of projects owns, each judged by that project. */
export interface OwnedFindings {
  readonly deepStacks: readonly DeepStackFinding[];
  readonly reactResults?: readonly ReactResult[];
  readonly wideCallables: readonly WideCallableFinding[];
}
