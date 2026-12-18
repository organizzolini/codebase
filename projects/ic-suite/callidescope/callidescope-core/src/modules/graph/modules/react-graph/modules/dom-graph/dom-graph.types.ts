// 🏷️ Types

import type {
  ReactLimits,
  ReactNode,
  ReactTemplate,
} from "../../../../graph.types";
import type { CallableId, ReactFrame } from "@callidescope/interface";

/** Component members already expanded on the current recursive DOM path. */
export interface DomExpansionState {
  readonly visitedByComponent: ReadonlyMap<number, ReadonlySet<CallableId>>;
}

/** Condensed cycle membership and memoized state used while expanding DOM trees. */
export interface DomGraphContext {
  readonly componentIdByCallable: ReadonlyMap<CallableId, number>;
  readonly memo: Map<
    CallableId,
    WeakMap<readonly ReactNode[], Map<string, DomNodeSummary>>
  >;
  readonly templates: ReadonlyMap<CallableId, ReactTemplate>;
}

/** One measured DOM metric value and the path that establishes it. */
export interface DomMetricValue {
  frames: readonly ReactFrame[];
  isLowerBound: boolean;
  value: number;
}

/** DOM depth, breadth, direct-child counts, and opaque paths for one subtree. */
export interface DomNodeSummary {
  breadth: DomMetricValue;
  depth: DomMetricValue;
  topCount: number;
  topIsLowerBound: boolean;
  unresolved: (readonly ReactFrame[])[];
}

/** Arguments for measuring one component root against its project's DOM limits. */
export interface MeasureDomRootArguments {
  readonly context: DomGraphContext;
  readonly limits: ReactLimits;
  readonly projectName: string;
  readonly rootId: CallableId;
}
