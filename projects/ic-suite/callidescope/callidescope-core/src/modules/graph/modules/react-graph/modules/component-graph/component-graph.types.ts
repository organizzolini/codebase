// 🏷️ Types

import type {
  CallableCollection,
  DiscoveredCallable,
} from "../../../../../callables/callables.types";
import type {
  ReactLimits,
  ReactNode,
  ReactTemplate,
} from "../../../../graph.types";
import type { CallableId, ReactFrame } from "@callidescope/interface";
import type ts from "typescript";

/** Arguments for reading one component's JSX template. */
export interface CollectComponentTemplateArguments {
  readonly callable: DiscoveredCallable;
  readonly collection: CallableCollection;
}

/** Identifies one node on the path from the template roots to a children slot. */
export interface ComponentChildrenPathSegment {
  readonly index: number;
  readonly node: ReactNode;
}

/** One pending component node and its path through the immutable template tree. */
export interface ComponentChildrenSearchStack {
  readonly next: ComponentChildrenSearchStack | undefined;
  readonly node: ReactNode;
  readonly path: readonly ComponentChildrenPathSegment[];
}

/** Component members already expanded on the current recursive path. */
export interface ComponentExpansionState {
  readonly visitedByComponent: ReadonlyMap<number, ReadonlySet<CallableId>>;
}

/** Per-run graph and memoized state used while expanding component templates. */
export interface ComponentGraphContext {
  readonly componentDepthByCallable: ReadonlyMap<CallableId, number>;
  readonly componentIdByCallable: ReadonlyMap<CallableId, number>;
  readonly cyclicCallableIds: ReadonlySet<CallableId>;
  readonly memo: Map<
    CallableId,
    WeakMap<readonly ReactNode[], Map<string, ComponentNodeSummary>>
  >;
  readonly templates: ReadonlyMap<CallableId, ReactTemplate>;
}

/** One measured component metric value and the path that establishes it. */
export interface ComponentMetricValue {
  frames: readonly ReactFrame[];
  isLowerBound: boolean;
  value: number;
}

/** Component depth, breadth, and direct-child counts for one subtree. */
export interface ComponentNodeSummary {
  breadth: ComponentMetricValue;
  depth: ComponentMetricValue;
  topCount: number;
  topIsLowerBound: boolean;
}

/** One queued AST node and its nearest component-tree parent. */
export interface ComponentWalkFrame {
  readonly children: ReactNode[];
  readonly node: ts.Node;
  readonly parent: ReactNode | undefined;
}

/** Arguments for measuring one component root against its project's limits. */
export interface MeasureComponentRootArguments {
  readonly context: ComponentGraphContext;
  readonly limits: ReactLimits;
  readonly projectName: string;
  readonly rootId: CallableId;
}
