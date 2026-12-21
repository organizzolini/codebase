// 🔐 Private Constants

// 🔑 Public Constants

/** Names the workspace root when it is a traced project. */
export const ROOT_PROJECT_LABEL = ".";

/** Header of the per-project index table. */
export const MARKDOWN_PROJECT_INDEX_HEADER =
  "| Project | Deepest | Limit | Headroom | Widest |\n| --- | --- | --- | --- | --- |";

/** Header of the workspace index when React results were measured. */
export const MARKDOWN_PROJECT_INDEX_REACT_HEADER =
  "| Project | Deepest | Limit | Headroom | Widest | React results |\n| --- | --- | --- | --- | --- | --- |";

/** Header of the depth-headroom scoreboard. */
export const MARKDOWN_HEADROOM_HEADER =
  "| Headroom | Projects |\n| --- | --- |";

/** Bucket holding the projects whose deepest stack broke their own limit. */
export const HEADROOM_BUCKET_OVER_LIMIT = "over limit";

/** Bucket holding the projects sitting exactly on their own limit. */
export const HEADROOM_BUCKET_AT_LIMIT = "0 — at limit";

/** Bucket holding the projects one frame from their own limit. */
export const HEADROOM_BUCKET_ONE = "1";

/** Bucket holding the projects two or three frames from their own limit. */
export const HEADROOM_BUCKET_TWO_TO_THREE = "2–3";

/** Bucket holding the projects with room to spare. */
export const HEADROOM_BUCKET_FOUR_PLUS = "4+";

/** Bucket for projects with no stack. Such a limit gates nothing. */
export const HEADROOM_BUCKET_UNMEASURED = "no stacks";

/** Scoreboard bucket order, tightest first. Fixed, so empty ones still print. */
export const HEADROOM_BUCKET_ORDER = [
  HEADROOM_BUCKET_OVER_LIMIT,
  HEADROOM_BUCKET_AT_LIMIT,
  HEADROOM_BUCKET_ONE,
  HEADROOM_BUCKET_TWO_TO_THREE,
  HEADROOM_BUCKET_FOUR_PLUS,
  HEADROOM_BUCKET_UNMEASURED,
] as const;
