// 🏷️ Types

import type { ReactFrame } from "@callidescope/interface";

/** One measured metric value and the path that establishes it. */
export interface ReactMetricValue {
  frames: readonly ReactFrame[];
  isLowerBound: boolean;
  value: number;
}

/** What one subtree measures as component and DOM trees. */
export interface ReactNodeSummary {
  component: ReactTreeMeasurement;
  dom: ReactTreeMeasurement;
  /** The paths to components whose DOM output is unknown. */
  unresolved: readonly (readonly ReactFrame[])[];
}

/** Depth, breadth, and direct-child counts for one subtree. */
export interface ReactTreeMeasurement {
  breadth: ReactMetricValue;
  depth: ReactMetricValue;
  topCount: number;
  topIsLowerBound: boolean;
}
