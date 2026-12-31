import type { ReactNode } from "../../../../graph.types";
import type {
  ReactMetricValue,
  ReactTreeMeasurement,
} from "./react-tree.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Reused for components with no passed JSX children. */
export const EMPTY_NODES: readonly ReactNode[] = [];

/** A metric nothing has been measured for. */
export const EMPTY_METRIC: ReactMetricValue = {
  frames: [],
  isLowerBound: false,
  value: 0,
};

/** A tree with no nodes. */
export const EMPTY_TREE: ReactTreeMeasurement = {
  breadth: EMPTY_METRIC,
  depth: EMPTY_METRIC,
  topCount: 0,
  topIsLowerBound: false,
};
