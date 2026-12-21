import type {
  FacetValueFieldsFragment,
  SortDirection,
} from "../../../../../../graphql/generated/operations";
import type { EventGroupLevelInput } from "../../../../../calendar-frame/events-api.types";
import type { EventFilterQuery } from "../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type { EventGroupField } from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { LayoutName } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { QuerySortLevel } from "../../../../../query-bar/components/sort-strip/sort-strip.types";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * One choice of the event menu, with what it does when picked.
 */
export interface EventQueryItem {
  checked: boolean;
  /**
   * How many of the tags beneath a parent are picked, over all of them.
   */
  count?: undefined | { picked: number; total: number };
  /**
   * How far beneath its tag root a tag sits, which indents it; 0 for the root itself or a timing.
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
 * One submenu's choices: the event's tags, then its timings.
 */
export interface EventQuerySections {
  onTagsChange?: (changes: readonly { checked: boolean; id: string }[]) => void;
  tags: EventQueryItem[];
  timings: EventQueryItem[];
}

/** A tag the event carries or sits under, as offered. */
export interface EventQueryTag {
  /**
   * Whether tags lie beneath it, so a grouping or sort can split by them.
   */
  branch: boolean;
  /**
   * How far beneath its tag root the menu draws the tag, when that is not the tag's own depth.
   */
  depth?: number | undefined;
  field: EventGroupField;
  icon: ReactNode;
  /**
   * The root's field id, or the tag's own id.
   */
  id: string;
  name: string;
  /**
   * The tag itself; none for its root.
   */
  value?: FacetValueFieldsFragment | undefined;
}

/** The link's query as the menu reads it, and where it writes. */
export interface EventQueryValue {
  fields: readonly EventGroupField[];
  filter: EventFilterQuery;
  grouping: readonly EventGroupLevelInput[];
  /**
   * Whether the link names no grouping, which means every tag root.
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
