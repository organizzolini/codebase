// 🔐 Private Constants

// 🔑 Public Constants

/** The key of every shared base entity, so no copy. */
export const POSTGRES_NORMALIZATION_ID_COLUMN = "id";

/** Steps of the longest route beside a shortcut. */
export const POSTGRES_NORMALIZATION_MAXIMUM_STEPS = 3;

/** The end of a column such as `comment_count`. */
export const POSTGRES_NORMALIZATION_TOTAL_PATTERN = /_count$/u;

/** Types a count of rows can equal. */
export const POSTGRES_NORMALIZATION_TOTAL_TYPE_PATTERN =
  /^(?:bigint|integer|numeric|smallint)\b/u;
