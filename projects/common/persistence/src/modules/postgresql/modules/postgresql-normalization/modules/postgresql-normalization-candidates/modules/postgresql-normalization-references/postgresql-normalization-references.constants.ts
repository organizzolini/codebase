// 🔐 Private Constants

// 🔑 Public Constants

/** Steps of the longest route beside a shortcut. */
export const POSTGRES_NORMALIZATION_MAXIMUM_STEPS = 3;

/** Shared columns that name or place a row, so never copies. */
export const POSTGRES_NORMALIZATION_OWN_COLUMNS: ReadonlySet<string> = new Set([
  "id",
  "position",
  "rank",
]);
