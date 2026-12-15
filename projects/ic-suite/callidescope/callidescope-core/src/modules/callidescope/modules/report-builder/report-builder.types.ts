// 🏷️ Types

import type { DiscoveredCallable } from "../../../callables/callables.types";
import type { EntryPointCollection } from "../../../entries/entries.types";
import type {
  CondensedGraph,
  DepthMeasurement,
} from "../../../graph/graph.types";
import type {
  BreadthMeasurement,
  CallGraph,
} from "../../../graph/modules/callables/callable-graph.types";
import type { CallableId, ReactResult } from "@callidescope/interface";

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
