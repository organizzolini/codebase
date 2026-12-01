import type { EventFacetValue } from "../../calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { SplitLevel } from "../../calendar-query/branch-split-button/branch-split-button.types";
import type { EventFilterQuery } from "../../calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type {
  EventGroupField,
  EventGroupLevel,
} from "../../calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * One choice of the event menu, with what it does when picked.
 */
export interface EventQueryItem {
  checked: boolean;
  /**
   * How far beneath its tag root a tag sits, which indents it; 0 for the root itself or a timing.
   */
  depth?: number | undefined;
  /**
   * The event's own value, shown beside the name.
   */
  detail?: string | undefined;
  direction?: "asc" | "desc" | undefined;
  /**
   * Whether the action cannot take this row: it is drawn grayed and does nothing.
   */
  disabled?: boolean | undefined;
  icon?: ReactNode;
  id: string;
  label: string;
  onSelect: () => void;
  /**
   * The row's split button, for a parent: whether every leaf beneath it is picked, and the press that picks or clears them all.
   */
  split?:
    | undefined
    | {
        level: SplitLevel;
        onToggle: () => void;
        picked: number;
        total: number;
      };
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
  tags: EventQueryItem[];
  timings: EventQueryItem[];
}

/**
 * A tag the event carries or sits under, as a menu offers it.
 */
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
  value?: EventFacetValue | undefined;
}

/**
 * The link's query as the event menu reads it, and where it writes changes.
 */
export interface EventQueryValue {
  fields: readonly EventGroupField[];
  filter: EventFilterQuery;
  grouping: readonly EventGroupLevel[];
  /**
   * Whether the link names no grouping, which means every tag root.
   */
  isDefaultGrouping: boolean;
  onFilterChange: (filter: EventFilterQuery) => void;
  onGroupingChange: (grouping: EventGroupLevel[]) => void;
  onSortChange: (sort: GroupSort[] | undefined) => void;
  sort: readonly GroupSort[] | undefined;
}

/**
 * The sorts shown, their tokens, and what picking a token does.
 */
export interface SortChoice {
  select: (token: string) => () => void;
  sorts: readonly GroupSort[];
  tokens: readonly string[];
}
