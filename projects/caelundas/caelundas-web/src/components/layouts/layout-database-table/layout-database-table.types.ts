// 🏷️ Types

import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../graphql/generated/operations";
import type { CalendarNavigation } from "../../../hooks/layouts/use-calendar-navigation/use-calendar-navigation.types";
import type { DateRangeValue } from "../../page/calendar-date-picker/calendar-date-picker.types";
import type { EventGroupNode } from "../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { QuerySortLevel } from "../../querying/query-bar/components/sort-strip/sort-strip.types";

/**
 * Days: `from` included, `through` excluded, both `YYYY-MM-DD` in `timeZone`.
 */
export interface DayRange {
  from: string;
  through: string;
  timeZone: string;
}

/** Events, tag roots, grouping, sorts, columns, days, and handlers. */
export interface LayoutDatabaseTableProperties {
  anchor: Date;
  className?: string;
  /**
   * The columns to show, as the link names them; the defaults when absent.
   */
  columns?: readonly string[] | undefined;
  events: readonly CalendarEventRecord[];
  facets: readonly FacetFieldsFragment[];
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
   * The groups the API put on the page, in their order under the sort; every group, as built, when absent.
   */
  groupOrder?: null | readonly GroupOrder[] | undefined;
  /**
   * The last day the table lists, as `YYYY-MM-DD`; the date's whole month when absent.
   */
  lastDay?: string | undefined;
  onColumnsChange?: ((columns: readonly string[]) => void) | undefined;
  onNavigationChange: (navigation: CalendarNavigation) => void;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  onSortChange?: ((sort: QuerySortLevel[] | undefined) => void) | undefined;
  sort?: readonly QuerySortLevel[] | undefined;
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
      depth: number;
      /**
       * The list it follows the first events of: a group's id, or the flat list's.
       */
      groupId: string;
      id: string;
      kind: "more";
      /**
       * How many events loading more adds: a page, or what is left of the list.
       */
      next: number;
      /**
       * How many events of the list are not shown yet.
       */
      remaining: number;
      /**
       * How many events of the list are shown.
       */
      shown: number;
      /**
       * How many events the list holds.
       */
      total: number;
    }
  | {
      depth: number;
      expanded: boolean;
      id: string;
      kind: "group";
      node: EventGroupNode;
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
