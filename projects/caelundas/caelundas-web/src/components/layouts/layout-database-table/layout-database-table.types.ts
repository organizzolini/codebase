// 🏷️ Types

import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../graphql/generated/operations";
import type { ToolbarNavigation } from "../../../hooks/layouts/use-toolbar-navigation/use-toolbar-navigation.types";
import type { DateRangeValue } from "../../page/calendar-date-picker/calendar-date-picker.types";
import type { EventFilterQuery } from "../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGroupNode } from "../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  PageData,
  PageQuery,
} from "../../querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { CalendarEventRecord } from "../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { QuerySortLevel } from "../../querying/query-bar/components/sort-strip/sort-strip.types";

/**
 * Days: `from` included, `through` excluded, both `YYYY-MM-DD` in `timeZone`.
 */
export interface DayRange {
  from: string;
  through: string;
  timeZone: string;
}

/**
 * A row's clip-path and divider color.
 */
export interface StickyPlan {
  clip: string;
  line: string;
  shift: string;
}

/**
 * A body row's edges, group depth, and whether it is stuck.
 */
export interface StickyRow {
  bottom: number;
  depth: number | undefined;
  stuck: boolean;
  top: number;
}

/**
 * A column of the table: what its cells show of each event.
 */
export interface TableColumn {
  /**
   * The lucide slug that leads the header's name when it has no symbol.
   */
  icon?: string;
  id: string;
  kind: "duration" | "end" | "group" | "name" | "number" | "start" | "tag";
  label: string;
  /**
   * For a deep tag column, the tag's own name.
   */
  name?: string;
  /**
   * For a tag column, the path whose tags the cells name, a root's name or a tag's whole path.
   */
  prefix?: string;
}

/** Events, tag roots, grouping, sorts, columns, days, and handlers. */
export interface TableLayoutProperties {
  anchor: Date;
  /**
   * Colors an event as the loaded ones are, for the events of the groups it reads; they stay uncolored when absent.
   */
  colorOf?: ((event: CalendarEventRecord) => null | string) | undefined;
  /**
   * The columns to show, as the link names them; the defaults when absent.
   */
  columns?: readonly string[] | undefined;
  events: readonly CalendarEventRecord[];
  facets: readonly FacetFieldsFragment[];
  /**
   * The filter the table's groups and events are read under; none when absent.
   */
  filter?: EventFilterQuery | undefined;
  /**
   * The place of the first event of the page when the table is not grouped, from 1; the first when absent.
   */
  firstPosition?: number | undefined;
  /**
   * Colors by tag key for the group pills; none when colors are off.
   */
  groupColors?: ReadonlyMap<string, string> | undefined;
  grouping: readonly EventGroupLevelInput[];
  /**
   * The last day the table lists, as `YYYY-MM-DD`; the date's whole month when absent.
   */
  lastDay?: string | undefined;
  onColumnsChange?: ((columns: readonly string[]) => void) | undefined;
  onNavigationChange: (navigation: ToolbarNavigation) => void;
  /**
   * Called with where the page strip stands among the pages of the top level of a grouped table, once they are read.
   */
  onPageChange?: ((page: PageData) => void) | undefined;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  onSortChange?: ((sort: QuerySortLevel[] | undefined) => void) | undefined;
  /**
   * The page of the top level of a grouped table the link asks for; the first page when absent.
   */
  pageQuery?: PageQuery | undefined;
  sort?: readonly QuerySortLevel[] | undefined;
  timeZone: string;
}

/**
 * How much of each group's list shows, and where the table starts.
 */
export interface TablePaging {
  /**
   * The place of the first event of the table's page when it is not grouped, from 1.
   */
  firstPosition?: number | undefined;
  limits?: ReadonlyMap<string, number> | undefined;
}

/**
 * A table row: a group, an event, or a row showing more.
 */
export type TableRowModel =
  | {
      /**
       * How many distinct values the group shows in each column of the table, in the columns' order.
       */
      columnCounts: readonly number[];
      depth: number;
      expanded: boolean;
      id: string;
      kind: "group";
      node: EventGroupNode;
    }
  | {
      depth: number;
      /**
       * The list it follows the first of: the id of a group whose events or groups it lists, or the flat list's.
       */
      groupId: string;
      id: string;
      kind: "more";
      /**
       * How many rows loading more adds: a page, or what is left of the list.
       */
      next: number;
      /**
       * How many rows of the list are not shown yet.
       */
      remaining: number;
      /**
       * How many rows of the list are shown.
       */
      shown: number;
      /**
       * How many rows the list holds.
       */
      total: number;
    }
  | {
      depth: number;
      id: string;
      kind: "event";
      /**
       * Its place in its list, from 1; in an ungrouped table, in the whole list across pages.
       */
      position: number;
      record: CalendarEventRecord;
    };

/**
 * A tag a tag column names: its id and its name.
 */
export interface TagCellEntry {
  id: string;
  label: string;
}
