import type { QueryCondition } from "../../queries.types";

// 🏷️ Types

/** Whether to keep a condition; `isAlternative` means inside an `or`. */
export type FilterKeeper = (
  condition: QueryCondition,
  isAlternative: boolean,
) => boolean;
