import type {
  NamedAttribute,
  SqlStatement,
} from "../query-lookup/query-lookup.types";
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
  /** The chosen headings' ids, or numbers; empty when only `other` is. */
  readonly chosen: readonly string[] | undefined;
  readonly field: NamedAttribute;
  /** Whether `other` is listed. */
  readonly hasOther: boolean;
}

/** What a page of a level's headings is compiled from. */
export interface GroupPageInput {
  /** The statement selecting the `id` of each meander under the path. */
  readonly filtered: Omit<SqlStatement, "sort">;
  readonly level: GroupLevel;
  readonly page: number;
  readonly size: number;
}

/** A heading with the totals, or the totals alone. */
export interface HeadingRow {
  readonly count: null | number;
  /** The meanders under the path. */
  readonly items: number;
  readonly name: null | string;
  readonly note: null | string;
  readonly slug: null | string;
  /** The headings the level holds. */
  readonly total: number;
  /** The number a number's heading stands for. */
  readonly value: null | number;
}
