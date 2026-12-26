import type { ReactLimits, ReactNode } from "../../../../graph.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Stable reporting order for configured component metrics. */
export const COMPONENT_METRIC_LIMITS = [
  { limit: "maximumComponentBreadth", metric: "component-breadth" },
  { limit: "maximumComponentDepth", metric: "component-depth" },
] as const satisfies readonly {
  readonly limit: keyof ReactLimits;
  readonly metric: "component-breadth" | "component-depth";
}[];

/** Reused for components with no passed JSX children. */
export const EMPTY_COMPONENT_NODES: readonly ReactNode[] = [];
