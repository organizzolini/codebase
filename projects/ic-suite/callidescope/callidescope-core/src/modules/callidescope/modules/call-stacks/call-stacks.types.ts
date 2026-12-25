// 🏷️ Types

import type { DiscoveredCallable } from "../../../callables/callables.types";
import type {
  CallGraph,
  CondensedGraph,
  DepthMeasurement,
} from "../../../graph/graph.types";
import type { EntryPoint } from "../entries/entries.types";
import type { CallableId } from "@callidescope/interface";

/** One named callable: what a comparison reads of it. */
export interface MeasuredCallable {
  /** `<file>#<qualified-name>`, which same-named callables share. */
  readonly address: string;
  /** Distinct callees, counting those of the unnamed callbacks inside it. */
  readonly breadth: number;
  readonly depth: number;
  /** True when the depth runs through a call that could not be followed. */
  readonly isLowerBound: boolean;
  readonly projectName: string;
}

/** One measurement's call stacks, flat enough to pass between processes. */
export interface MeasuredCallStacks {
  /** Every named callable of every project reached, in source order. */
  readonly callables: readonly MeasuredCallable[];
  /** Each named entry point's deepest path, as positions in `callables`, itself first. */
  readonly entryPoints: readonly (readonly number[])[];
  /** The projects the run was scoped to: the ones a comparison covers. */
  readonly projectNames: readonly string[];
  /** Workspace projects the run did not reach, so says nothing about. */
  readonly unreachedProjectNames: readonly string[];
}

/** Arguments for reading a run's call stacks. */
export interface ReadCallStacksArguments {
  readonly callablesById: ReadonlyMap<CallableId, DiscoveredCallable>;
  readonly condensed: CondensedGraph;
  readonly entryPoints: readonly EntryPoint[];
  readonly graph: CallGraph;
  readonly measurement: DepthMeasurement;
  readonly projectNames: readonly string[];
  readonly unreachedProjectNames: readonly string[];
}
