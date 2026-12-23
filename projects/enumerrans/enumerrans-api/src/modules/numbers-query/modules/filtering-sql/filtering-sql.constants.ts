// 🔐 Private Constants

// 🔑 Public Constants

/** The branches numbers carry, whose `other` keeps only their own numbers. */
export const CARRIED_BRANCHES: readonly string[] = [
  "abundant",
  "multi-perfect",
  "prime",
  "superabundant",
];

/** No stored abundancy has a larger denominator: each divides its number. */
export const ABUNDANCY_MAXIMUM_DENOMINATOR = 1_000_000;

/** Abundancy bounds beyond this keep the same numbers. */
export const ABUNDANCY_BOUND_LIMIT = 1000;

/** Whole bounds beyond this keep the same numbers. */
export const FIELD_BOUND_LIMIT = 1_000_000_000_000_000;

/** The value for numbers fitting no child or bucket. */
export const OTHER = "other";
