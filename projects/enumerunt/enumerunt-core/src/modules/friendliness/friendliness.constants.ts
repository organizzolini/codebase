import type { RangeContext } from "../classify/classify.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Per range, counts of m sharing each abundancy; filled on first use. */
export const ABUNDANCY_COUNTS = new WeakMap<
  RangeContext,
  Map<string, number>
>();
