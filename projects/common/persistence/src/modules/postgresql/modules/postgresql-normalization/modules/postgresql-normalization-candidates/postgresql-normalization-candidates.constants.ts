// 🔐 Private Constants

// 🔑 Public Constants

/** Columns of the shared base entities, no facts of a row. */
export const POSTGRES_NORMALIZATION_AUDIT_COLUMNS: ReadonlySet<string> =
  new Set([
    "created_at",
    "created_by",
    "deleted_at",
    "deleted_by",
    "updated_at",
    "updated_by",
  ]);

/** What TypeORM adds to a tree's table name for its closure table. */
export const POSTGRES_NORMALIZATION_CLOSURE_SUFFIX = "_closure";

/** A comment saying that a column repeats others. */
export const POSTGRES_NORMALIZATION_DERIVED_PATTERN = /\bderived\b/iu;

/** Types holding several values: arrays and JSON. */
export const POSTGRES_NORMALIZATION_GROUP_TYPE_PATTERN = /^jsonb?$|\[\]$/u;

/** The key of every shared base entity, so no copy. */
export const POSTGRES_NORMALIZATION_ID_COLUMN = "id";

/** Shorter keys leave no two lists beside a determining column. */
export const POSTGRES_NORMALIZATION_LIST_KEY_MINIMUM = 3;

/** Wider keys have too many parts, and splits, to test them all. */
export const POSTGRES_NORMALIZATION_KEY_MAXIMUM = 6;

/** Steps of the longest route beside a shortcut. */
export const POSTGRES_NORMALIZATION_MAXIMUM_STEPS = 3;

/** More determining columns than this are not tested in pairs. */
export const POSTGRES_NORMALIZATION_PAIR_MAXIMUM = 20;

/** The digits ending a column such as `phone_1`. */
export const POSTGRES_NORMALIZATION_NUMBER_PATTERN = /\d+$/u;

/** The end of a column such as `comment_count`. */
export const POSTGRES_NORMALIZATION_TOTAL_PATTERN = /_count$/u;

/** Types a count of rows can equal. */
export const POSTGRES_NORMALIZATION_TOTAL_TYPE_PATTERN =
  /^(?:bigint|integer|numeric|smallint)\b/u;

/** Types that never determine: timestamps, floating-point numbers, and JSON. */
export const POSTGRES_NORMALIZATION_EXCLUDED_TYPE_PATTERN =
  /^(?:double precision|jsonb?|real|timestamp)\b/u;
