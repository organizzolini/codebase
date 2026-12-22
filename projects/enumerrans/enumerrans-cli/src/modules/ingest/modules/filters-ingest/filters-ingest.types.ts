import type { GROUPS } from "@codebase/enumerrans-core";

// 🏷️ Types

/** One row of `filters`, before its bitmap is built in the database. */
export interface FilterRow {
  readonly end: null | number;
  readonly groupId: string;
  /** Whether it heads its group's level, rather than only selecting. */
  readonly isHeading: boolean;
  readonly members: readonly number[];
  readonly slug: string;
  readonly start: null | number;
  readonly tagId: null | string;
  readonly value: null | number;
}

/** A group as enumerrans-core defines it. */
export type GroupSpec = (typeof GROUPS)[number];
