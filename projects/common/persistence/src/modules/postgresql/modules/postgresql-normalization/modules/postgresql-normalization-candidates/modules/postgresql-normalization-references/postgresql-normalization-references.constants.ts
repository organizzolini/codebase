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

/** The end of a column such as `comment_count`. */
export const POSTGRES_NORMALIZATION_TOTAL_PATTERN = /_count$/u;

/** Types a count of rows can equal. */
export const POSTGRES_NORMALIZATION_TOTAL_TYPE_PATTERN =
  /^(?:bigint|integer|numeric|smallint)\b/u;
