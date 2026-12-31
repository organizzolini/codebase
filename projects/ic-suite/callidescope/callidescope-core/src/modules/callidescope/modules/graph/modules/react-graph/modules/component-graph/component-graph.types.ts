// 🏷️ Types

import type { ReactNode, ReactTemplate } from "../../../../graph.types";
import type { ReactNodeSummary } from "../react-tree/react-tree.types";
import type { CallableId } from "@callidescope/interface";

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
    WeakMap<readonly ReactNode[], Map<string, ReactNodeSummary>>
  >;
  readonly templates: ReadonlyMap<CallableId, ReactTemplate>;
}
