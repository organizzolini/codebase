import type {
  SortLevelInput,
  SortOrder,
} from "../../../../../../graphql/generated/operations";
import type {
  FacetValueFieldsFragment,
  LevelsGrouping,
} from "../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { LayoutName } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { QueryFilterRule } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🏷️ Types

/** A field or value the event carries, as offered. */
export interface EventQueryAttribute {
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
  direction?: SortOrder | undefined;
  /**
   * Whether the action cannot take this row: it is drawn grayed and does nothing.
   */
  disabled?: boolean | undefined;
  icon?: ReactNode;
  id: string;
  /** What a search finds an attribute by besides its name. */
  keywords?: readonly string[] | undefined;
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
  operator: QueryFilterRule["operator"];
  values: readonly string[];
}

/**
 * The choices of one menu action: the attributes, then the timings.
 */
export interface EventQuerySections {
  attributes: EventQueryItem[];
  timings: EventQueryItem[];
}

/** The link's query as the menu reads it, and where it writes. */
export interface EventQueryValue {
  fields: readonly EventGroupField[];
  filter: readonly QueryFilterRule[];
  grouping: LevelsGrouping;
  /**
   * Whether the link names no grouping, which means the default grouping.
   */
  isDefaultGrouping: boolean;
  /**
   * The layout shown, whose date groups the menu lists.
   */
  layout: LayoutName;
  onFilterChange: (filter: QueryFilterRule[]) => void;
  onGroupingChange: (grouping: LevelsGrouping) => void;
  onSortChange: (sort: SortLevelInput[] | undefined) => void;
  sort: readonly SortLevelInput[] | undefined;
}

/**
 * The sorts shown, their tokens, and what picking a token does.
 */
export interface SortChoice {
  select: (token: string) => () => void;
  sorts: readonly SortLevelInput[];
  tokens: readonly string[];
}
