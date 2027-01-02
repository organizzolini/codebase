import type { TagSlug } from "./classify.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Euler–Mascheroni constant, the gamma in Robin's inequality. */
export const EULER_GAMMA = 0.5772156649015329;

/** Each magnitude tag with the largest number it holds, ascending. */
export const MAGNITUDE_TAGS: readonly (readonly [number, TagSlug])[] = [
  [9, "magnitude-1-9"],
  [99, "magnitude-10-99"],
  [999, "magnitude-100-999"],
  [9999, "magnitude-1000-9999"],
  [99_999, "magnitude-10000-99999"],
  [999_999, "magnitude-100000-999999"],
  [9_999_999, "magnitude-1000000-9999999"],
];
