import type { StickyPlan } from "./use-table-sticky.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** How a row wholly under the headings is drawn: not at all. */
export const HIDDEN_PLAN: StickyPlan = {
  clip: "inset(100%)",
  line: "transparent",
  shift: "",
};

/** How many pixels from its place a heading still counts as stuck. */
export const STICKY_TOLERANCE = 1;
