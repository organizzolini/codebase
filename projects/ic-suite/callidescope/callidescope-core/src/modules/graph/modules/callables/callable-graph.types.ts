// 🏷️ Types

import type { DiscoveredCallable } from "../../../callables/callables.types";
import type { EdgeCollection } from "../../../edges/edges.types";
import type { CondensedGraph, DepthMeasurement } from "../../graph.types";
import type {
  CallableId,
  CallEdge,
  UnresolvedCall,
} from "@callidescope/interface";

/** Arguments for assembling a callable graph from resolved edges. */
export interface AssembleCallableEdgesArguments {
  readonly callableIds: Iterable<CallableId, undefined, undefined>;
  readonly edges: EdgeCollection;
}

/** The call graph, its cycle condensation, and its depth and breadth measurements. */
export interface AssembledCallableGraph {
  readonly breadthMeasurement: BreadthMeasurement;
  readonly condensed: CondensedGraph;
  readonly graph: CallGraph;
  readonly measurement: DepthMeasurement;
}

/** Breadth for every callable measured. */
export interface BreadthMeasurement {
  readonly byCallable: ReadonlyMap<CallableId, CallableBreadth>;
}

/** Arguments for tracing every path in one direction from a callable. */
export interface BuildCallAddressStacksArguments {
  readonly callablesById: ReadonlyMap<CallableId, DiscoveredCallable>;
  readonly graph: CallGraph;
  readonly startId: CallableId;
}

/** Direct callee count. `calleeIds` holds distinct callees, not call sites. */
export interface CallableBreadth {
  readonly breadth: number;
  readonly calleeIds: readonly CallableId[];
}

/** What one direction's walk reads neighbors from and may render. */
export interface CallableDepthTraversalContext {
  readonly adjacency: ReadonlyMap<CallableId, readonly CallableId[]>;
  readonly callablesById: ReadonlyMap<CallableId, DiscoveredCallable>;
}

/** One partly walked path, kept on an explicit stack rather than recursion. */
export interface CallableDepthTraversalFrame {
  /** The path's last member, kept alongside it rather than re-read from it. */
  readonly currentId: CallableId;
  nextIndex: number;
  readonly path: readonly CallableId[];
}

/** The assembled call graph, indexed both ways. */
export interface CallGraph {
  readonly calleeIdsByCaller: ReadonlyMap<CallableId, readonly CallableId[]>;
  readonly callerIdsByCallee: ReadonlyMap<CallableId, readonly CallableId[]>;
  readonly edges: readonly CallEdge[];
  /** Callables holding at least one call that could not be followed. */
  readonly unresolvedCallerIds: ReadonlySet<CallableId>;
  readonly unresolvedCalls: readonly UnresolvedCall[];
}

/** Arguments for measuring breadth across the graph, cycles included. */
export interface MeasureBreadthArguments {
  readonly callableIds: readonly CallableId[];
  readonly graph: CallGraph;
}
