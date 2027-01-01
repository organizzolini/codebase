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

/** The type of a column that only says yes or no. */
export const POSTGRES_NORMALIZATION_FLAG_TYPE = "boolean";

/** Types holding several values: arrays and JSON. */
export const POSTGRES_NORMALIZATION_GROUP_TYPE_PATTERN = /^jsonb?$|\[\]$/u;

/** What a key with too many parts leaves untested. */
export const POSTGRES_NORMALIZATION_KEY_PARTS =
  "parts of a key of 3 or more columns";

/** What a wide key or a sample leaves untested. */
export const POSTGRES_NORMALIZATION_LISTS = "independent lists";

/** What a table with too many determining columns leaves untested. */
export const POSTGRES_NORMALIZATION_PAIRS = "pairs of determining columns";

/** Shorter keys leave no two lists beside a determining column. */
export const POSTGRES_NORMALIZATION_LIST_KEY_MINIMUM = 3;

/** Wider keys have too many parts, and splits, to test them all. */
export const POSTGRES_NORMALIZATION_KEY_MAXIMUM = 6;

/** More determining columns than this are not tested in pairs. */
export const POSTGRES_NORMALIZATION_PAIR_MAXIMUM = 20;

/** The digits ending a column such as `phone_1`. */
export const POSTGRES_NORMALIZATION_NUMBER_PATTERN = /\d+$/u;

/** Types that never determine: timestamps, floating-point numbers and vectors of them, and JSON. */
export const POSTGRES_NORMALIZATION_EXCLUDED_TYPE_PATTERN =
  /^(?:double precision|jsonb?|real|timestamp|(?:[^(]+\.)?(?:half|sparse)?vec(?:tor)?)\b/u;
