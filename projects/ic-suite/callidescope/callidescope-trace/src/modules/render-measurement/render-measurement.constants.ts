// ♟️ Constants

import type { ReactLimits, ReactMetric, ReactNode } from "@callidescope/core";

/** Stable reporting order for configured React metrics. */
export const RENDER_METRIC_LIMITS = [
  { limit: "maximumComponentBreadth", metric: "component-breadth" },
  { limit: "maximumComponentDepth", metric: "component-depth" },
  { limit: "maximumDomBreadth", metric: "dom-breadth" },
  { limit: "maximumDomDepth", metric: "dom-depth" },
] as const satisfies readonly {
  readonly limit: keyof ReactLimits;
  readonly metric: ReactMetric;
}[];

/** Reused for components with no passed JSX children. */
export const EMPTY_RENDER_NODES: readonly ReactNode[] = [];
