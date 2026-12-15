import type { ReactLimits, ReactNode } from "@callidescope/interface";

// 🔐 Private Constants

// 🔑 Public Constants

/** Stable reporting order for configured DOM metrics. */
export const DOM_METRIC_LIMITS = [
  { limit: "maximumDomBreadth", metric: "dom-breadth" },
  { limit: "maximumDomDepth", metric: "dom-depth" },
] as const satisfies readonly {
  readonly limit: keyof ReactLimits;
  readonly metric: "dom-breadth" | "dom-depth";
}[];

/** Reused for components with no passed JSX children. */
export const EMPTY_DOM_NODES: readonly ReactNode[] = [];
