import type { NamedAttribute } from "../query-lookup/query-lookup.types";
import type { QuerySqlHeading } from "@codebase/persistence";

// 🏷️ Types

/** A grouping checked against the attributes. */
export interface GroupingPlan {
  /** Absent once the path is as deep as the grouping. */
  readonly level?: GroupLevel;
  /** What each step of the path keeps. */
  readonly opened: readonly QuerySqlHeading[];
}

/** The level a path reaches. */
export interface GroupLevel {
  readonly field: NamedAttribute;
  /** Chosen headings' slugs, menu order; empty lists every one. */
  readonly headings: readonly string[];
}

/** A heading with the totals, or the totals alone. */
export interface HeadingRow {
  readonly count: null | number;
  /** The meanders under the path. */
  readonly items: number;
  /** A number's or value's slug, or `other`. */
  readonly slug: null | string;
  /** The headings the level holds. */
  readonly total: number;
}
