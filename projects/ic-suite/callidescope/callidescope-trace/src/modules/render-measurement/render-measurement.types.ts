// 🏷️ Types

import type { CallableCollection } from "../callables/callables.types";
import type {
  CallableId,
  ReactFrame,
  ReactLimits,
  ReactMetric,
  ReactNode,
  ReactTemplate,
} from "@callidescope/core";

/** Arguments for measuring React trees below their configured roots. */
export interface MeasureRenderArguments {
  readonly limits: ReactLimits;
  readonly roots: readonly CallableId[];
  readonly templates: ReadonlyMap<CallableId, ReactTemplate>;
}

/** Arguments for collecting render templates and measuring grouped roots. */
export interface MeasureRenderCollectionArguments {
  readonly collection: CallableCollection;
  readonly rootGroups: readonly ReactRootGroup[];
}

/** Component members already expanded on the current recursive path. */
export interface ReactExpansionState {
  readonly visitedByComponent: ReadonlyMap<number, ReadonlySet<CallableId>>;
}

/** Per-call memoized state used while expanding component templates. */
export interface ReactMeasurementContext {
  readonly componentDepthByCallable: ReadonlyMap<CallableId, number>;
  readonly componentIdByCallable: ReadonlyMap<CallableId, number>;
  readonly cyclicCallableIds: ReadonlySet<CallableId>;
  readonly memo: Map<
    CallableId,
    WeakMap<readonly ReactNode[], Map<string, ReactNodeSummary>>
  >;
  readonly templates: ReadonlyMap<CallableId, ReactTemplate>;
}

/** One measured value and the render path that establishes it. */
export interface ReactMetricValue {
  frames: readonly ReactFrame[];
  isLowerBound: boolean;
  value: number;
}

/** Measurements retained for each rendered node and component template. */
export type ReactMetricValues = Record<ReactMetric, ReactMetricValue>;

/** Measurements and transparent-child counts for one render subtree. */
export interface ReactNodeSummary extends ReactMetricValues {
  topComponentCount: number;
  topComponentIsLowerBound: boolean;
  topDomCount: number;
  topDomIsLowerBound: boolean;
  unresolved: (readonly ReactFrame[])[];
}

/** React roots and their limits, grouped by the project that owns them. */
export interface ReactRootGroup {
  readonly limits: ReactLimits;
  readonly roots: readonly CallableId[];
}
