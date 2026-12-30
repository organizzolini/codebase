// 🏷️ Types

import type {
  CallableCollection,
  DiscoveredCallable,
} from "../../../callables/callables.types";
import type { CallEdge, UnresolvedCall } from "./modules/edges/edges.types";
import type {
  CallableId,
  ReactNodeKind,
  SourceLocation,
} from "@callidescope/interface";

/** Arguments for assembling the callable graph and everything derived from it. */
export interface AssembleCallableGraphArguments {
  readonly callablesById: ReadonlyMap<CallableId, DiscoveredCallable>;
  readonly excludeCallees: readonly string[];
  readonly includeConstructorEdges: boolean;
  readonly workspaceRoot: string;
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

/** Memoized longest-path result for one strongly connected component. */
export interface ComponentDepth {
  /** The successor lying on the deepest path, for O(depth) reconstruction. */
  readonly deepestSuccessor: number | undefined;
  readonly depth: number;
  /** True when the deepest path runs through an unfollowable call. */
  readonly reachesUnresolved: boolean;
}

/** Graph with cycles collapsed, as longest path needs no cycles. */
export interface CondensedGraph<NodeId = CallableId> {
  readonly componentIdByNode: ReadonlyMap<NodeId, number>;
  readonly memberIdsByComponent: readonly (readonly NodeId[])[];
  readonly successorsByComponent: readonly ReadonlySet<number>[];
}

/** Depth for every strongly connected component in the condensation. */
export interface DepthMeasurement {
  readonly byComponent: readonly ComponentDepth[];
}

/** A directed graph indexed by each node's outgoing edges. */
export interface DirectedGraph<NodeId> {
  readonly successorsByNode: ReadonlyMap<NodeId, readonly NodeId[]>;
}

/** Arguments for measuring depth across the graph. */
export interface MeasureDepthArguments<NodeId = CallableId> {
  readonly condensed: CondensedGraph<NodeId>;
  readonly graph: DirectedGraph<NodeId>;
  readonly unresolvedNodeIds?: ReadonlySet<NodeId>;
}

/** Arguments for measuring component and DOM trees below configured React roots. */
export interface MeasureReactArguments {
  readonly limits: ReactLimits;
  readonly projectName: string;
  readonly roots: readonly CallableId[];
  readonly templates: ReadonlyMap<CallableId, ReactTemplate>;
}

/** Arguments for collecting component templates and measuring grouped roots. */
export interface MeasureReactCollectionArguments {
  readonly collection: CallableCollection;
  readonly rootGroups: readonly ReactRootGroup[];
}

/** Shared React limits; an unset limit is absent, so it reads as `undefined`. */
export interface ReactLimits {
  readonly maximumComponentBreadth?: number | undefined;
  readonly maximumComponentDepth?: number | undefined;
  readonly maximumDomBreadth?: number | undefined;
  readonly maximumDomDepth?: number | undefined;
}

/** One element in a rendered tree. */
export interface ReactNode {
  /** The children represent mutually exclusive render alternatives. */
  readonly alternatives?: boolean;
  readonly children: readonly ReactNode[];
  readonly kind: ReactNodeKind;
  readonly location: SourceLocation;
  readonly tagName: string;
  /** Set for a traced component only. */
  readonly targetId: CallableId | undefined;
}

/** React roots and their limits, grouped by the project that owns them. */
export interface ReactRootGroup {
  readonly limits: ReactLimits;
  readonly projectName: string;
  readonly roots: readonly CallableId[];
}

/** One component's render output, as its JSX roots and where `{children}` renders. */
export interface ReactTemplate {
  readonly childrenSlot: "root" | ReactNode | undefined;
  readonly componentId: CallableId;
  readonly roots: readonly ReactNode[];
}
