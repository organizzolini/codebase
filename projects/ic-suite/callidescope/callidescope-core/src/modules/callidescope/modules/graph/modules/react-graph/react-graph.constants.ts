import type { ReactLimits } from "../../graph.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Stable reporting order for the configured metrics of each tree. */
export const REACT_METRIC_LIMITS = {
  component: [
    {
      limit: "maximumComponentBreadth",
      metric: "component-breadth",
      value: "breadth",
    },
    {
      limit: "maximumComponentDepth",
      metric: "component-depth",
      value: "depth",
    },
  ],
  dom: [
    { limit: "maximumDomBreadth", metric: "dom-breadth", value: "breadth" },
    { limit: "maximumDomDepth", metric: "dom-depth", value: "depth" },
  ],
} as const satisfies Record<
  string,
  readonly {
    readonly limit: keyof ReactLimits;
    readonly metric: string;
    readonly value: "breadth" | "depth";
  }[]
>;
