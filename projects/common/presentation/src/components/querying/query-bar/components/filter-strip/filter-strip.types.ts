import type {
  QueryMenuLimit,
  QueryMenuNode,
} from "../../../query-menu-tree/query-menu-tree.types";
import type { QueryFacetOptions } from "../../../query-strip/query-strip.types";
import type {
  QueryCatalog,
  QueryFilterRule,
  QueryNumberFilter,
  QueryRangeFilter,
  QueryRangeLimits,
} from "../../query-bar.types";
import type { ReactElement } from "react";

// 🏷️ Types

/** What one rule's facet reads, and how it writes rules. */
export interface FilterFacetContext {
  catalog: QueryCatalog;
  failedGroups: readonly string[];
  index: number;
  onLoadFilters: ((group: string) => void) | undefined;
  onRules: (rules: readonly QueryFilterRule[]) => void;
  /**
   * The ellipsis options every facet has.
   */
  options: QueryFacetOptions;
  renderPanel: (
    range: {
      bounds: QueryRangeFilter;
      limits: QueryRangeLimits | undefined;
    },
    toBlocked: (outside: boolean) => string | undefined,
    onApply: (bounds: QueryRangeFilter) => void,
  ) => ReactElement;
  rules: readonly QueryFilterRule[];
  /**
   * The groups and fields a rule can move to.
   */
  targets: readonly QueryMenuNode[];
  /**
   * What disables the picks whose rules would pass the cap.
   */
  toLimit: (
    toNext: (added: readonly string[]) => readonly QueryFilterRule[],
  ) => QueryMenuLimit | undefined;
}

/** A rule on a group's filters. */
export type GroupFilterRule = Extract<QueryFilterRule, { group: string }>;

/** A rule on a field's range. */
export type RangeFilterRule = Exclude<
  Extract<QueryFilterRule, { field: string }>,
  QueryNumberFilter
>;
