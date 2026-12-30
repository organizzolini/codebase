import type { NamedAttribute } from "../query-lookup/query-lookup.types";
import type { QuerySqlHeading } from "@codebase/persistence";

// 🏷️ Types

/** A grouping checked against the attributes. */
export interface GroupingPlan {
  /** The field grouped by; absent once the path is as deep as the grouping. */
  readonly level?: NamedAttribute;
  /** What each step of the path keeps. */
  readonly opened: readonly QuerySqlHeading[];
}

/** A heading with the totals, or the totals alone. */
export interface HeadingRow {
  readonly count: null | number;
  /** The meanders under the path. */
  readonly items: number;
  /** The place of the path answered. */
  readonly path: number;
  /** A number's or value's slug, or `other`. */
  readonly slug: null | string;
  /** The headings the level holds. */
  readonly total: number;
}
