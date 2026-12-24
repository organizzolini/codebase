import type { FacetValueFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { EventGroupLevelInput } from "../../../../../calendar-frame/events-api.types";
import type { EventFilterQuery } from "../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type { EventGroupField } from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { LayoutName } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type {
  QuerySortLevel,
  SortDirection,
} from "../../../../../query-bar/components/sort-strip/sort-strip.types";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * One choice of the event menu, with what it does when picked.
 */
export interface EventQueryItem {
  checked: boolean;
  /**
   * How many of a field's values are picked, over all.
   */
  count?: undefined | { picked: number; total: number };
  /**
   * 1 for a value, which its field holds; else 0.
   */
  depth?: number | undefined;
  /**
   * The event's own value, shown beside the name.
   */
  detail?: string | undefined;
  direction?: SortDirection | undefined;
  /**
   * Whether the action cannot take this row: it is drawn grayed and does nothing.
   */
  disabled?: boolean | undefined;
  icon?: ReactNode;
  id: string;
  label: string;
  onSelect: () => void;
}

/**
 * A filter rule the menu adds, merges into or removes.
 */
export interface EventQueryPick {
  fieldId: string;
  /**
   * Whether the rule holds many values, one added or removed at a time.
   */
  multi: boolean;
  operator: string;
  value: (number | string)[] | number | string;
}

/**
 * The choices of one menu action: the tags, then the timings.
 */
export interface EventQuerySections {
  tags: EventQueryItem[];
  timings: EventQueryItem[];
}

/** A field or value the event carries, as offered. */
export interface EventQueryTag {
  field: EventGroupField;
  icon: ReactNode;
  /**
   * The field's id, or the value's own.
   */
  id: string;
  name: string;
  /**
   * The value itself; none for a field's row.
   */
  value?: FacetValueFieldsFragment | undefined;
}

/** The link's query as the menu reads it, and where it writes. */
export interface EventQueryValue {
  fields: readonly EventGroupField[];
  filter: EventFilterQuery;
  grouping: readonly EventGroupLevelInput[];
  /**
   * Whether the link names no grouping, which means the default grouping.
   */
  isDefaultGrouping: boolean;
  /**
   * The layout shown, whose date groups the menu lists.
   */
  layout: LayoutName;
  onFilterChange: (filter: EventFilterQuery) => void;
  onGroupingChange: (grouping: EventGroupLevelInput[]) => void;
  onSortChange: (sort: QuerySortLevel[] | undefined) => void;
  sort: readonly QuerySortLevel[] | undefined;
}

/**
 * The sorts shown, their tokens, and what picking a token does.
 */
export interface SortChoice {
  select: (token: string) => () => void;
  sorts: readonly QuerySortLevel[];
  tokens: readonly string[];
}
