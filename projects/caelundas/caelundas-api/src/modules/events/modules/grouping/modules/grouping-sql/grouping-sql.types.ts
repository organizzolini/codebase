import type { TagIndex } from "../../../../../tags/tags.types";

// 🏷️ Types

/** The relations the levels read, each a name or a parenthesized select. */
export interface GroupingSource {
  /** One row of `first_day` and `last_day`, which bound During periods. */
  days: string;
  events: string;
  links: string;
}

/** What every level of one read compiles with. */
export interface LevelContext {
  index: TagIndex;
  parameters: unknown[];
  source: GroupingSource;
}

/** A level context whose source defaults to the tables. */
export interface LevelOptions {
  index: TagIndex;
  parameters: unknown[];
  source?: GroupingSource;
}
