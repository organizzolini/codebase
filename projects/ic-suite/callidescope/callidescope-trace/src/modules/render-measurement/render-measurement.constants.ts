// ♟️ Constants

import type {
  RenderLimits,
  RenderMetric,
  RenderNode,
} from "@callidescope/core";

/** Stable reporting order for configured render metrics. */
export const RENDER_METRIC_LIMITS = [
  { limit: "maximumComponentBreadth", metric: "component-breadth" },
  { limit: "maximumComponentDepth", metric: "component-depth" },
  { limit: "maximumDomBreadth", metric: "dom-breadth" },
  { limit: "maximumDomDepth", metric: "dom-depth" },
] as const satisfies readonly {
  readonly limit: keyof RenderLimits;
  readonly metric: RenderMetric;
}[];

/** Reused for components with no passed JSX children. */
export const EMPTY_RENDER_NODES: readonly RenderNode[] = [];
