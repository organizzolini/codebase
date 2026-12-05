// 🏷️ Types

import type { CallableCollection } from "../callables/callables.types";
import type {
  CallableId,
  RenderFrame,
  RenderLimits,
  RenderMetric,
  RenderNode,
  RenderTemplate,
} from "@callidescope/core";

/** Arguments for measuring render trees below their configured roots. */
export interface MeasureRenderArguments {
  readonly limits: RenderLimits;
  readonly roots: readonly CallableId[];
  readonly templates: ReadonlyMap<CallableId, RenderTemplate>;
}

/** Arguments for collecting render templates and measuring grouped roots. */
export interface MeasureRenderCollectionArguments {
  readonly collection: CallableCollection;
  readonly groups: readonly RenderMeasurementGroup[];
}

/** Component members already expanded on the current recursive path. */
export interface RenderExpansionState {
  readonly visitedByComponent: ReadonlyMap<number, ReadonlySet<CallableId>>;
}

/** Per-call memoized state used while expanding component templates. */
export interface RenderMeasurementContext {
  readonly componentDepthByCallable: ReadonlyMap<CallableId, number>;
  readonly componentIdByCallable: ReadonlyMap<CallableId, number>;
  readonly cyclicCallableIds: ReadonlySet<CallableId>;
  readonly memo: Map<
    CallableId,
    WeakMap<readonly RenderNode[], Map<string, RenderNodeSummary>>
  >;
  readonly templates: ReadonlyMap<CallableId, RenderTemplate>;
}

/** Limits and roots to measure against one callable collection. */
export interface RenderMeasurementGroup {
  readonly limits: RenderLimits;
  readonly roots: readonly CallableId[];
}

/** One measured value and the render path that establishes it. */
export interface RenderMetricValue {
  frames: readonly RenderFrame[];
  isLowerBound: boolean;
  value: number;
}

/** Measurements retained for each rendered node and component template. */
export type RenderMetricValues = Record<RenderMetric, RenderMetricValue>;

/** Measurements and transparent-child counts for one render subtree. */
export interface RenderNodeSummary extends RenderMetricValues {
  topComponentCount: number;
  topComponentIsLowerBound: boolean;
  topDomCount: number;
  topDomIsLowerBound: boolean;
  unresolved: (readonly RenderFrame[])[];
}
