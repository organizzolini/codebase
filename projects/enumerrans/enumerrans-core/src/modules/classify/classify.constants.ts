import type { TagSlug } from "./classify.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Euler–Mascheroni constant, the gamma in Robin's inequality. */
export const EULER_GAMMA = 0.5772156649015329;

/** Each magnitude tag with the largest number it holds, ascending. */
export const MAGNITUDE_TAGS: readonly (readonly [number, TagSlug])[] = [
  [10, "magnitude-1-10"],
  [100, "magnitude-11-100"],
  [1000, "magnitude-101-1000"],
  [10_000, "magnitude-1001-10000"],
  [100_000, "magnitude-10001-100000"],
  [1_000_000, "magnitude-100001-1000000"],
];
