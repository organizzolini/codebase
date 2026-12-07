import type {
  CalendarEventGroup,
  CalendarGroupReference,
  CellGroupOrdering,
} from "../../../components/calendar/events-calendar/components/calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGrouping } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";
import type { FacetFieldsFragment } from "../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What calendar groups gives.
 */
export interface UseCalendarGroupsResult {
  /**
   * Names the group an event falls under; each falls under.
   */
  createGroupOf: (
    grouping: EventGrouping,
    roots?: ReadonlyMap<string, number>,
    level?: number,
  ) => (event: CalendarEventRecord) => CalendarGroupReference;
  /**
   * Each tag root's place in the order the API lists them.
   */
  getRootOrder: (facets: readonly FacetFieldsFragment[]) => Map<string, number>;
  /**
   * Splits events into groups of the first grouping level, in tag.
   */
  groupCalendarEvents: (
    events: readonly CalendarEventRecord[],
    options: Readonly<
      Partial<CellGroupOrdering> & {
        colors?: ReadonlyMap<string, string> | undefined;
        grouping: EventGrouping;
        level?: number;
      }
    >,
  ) => CalendarEventGroup[];
  /**
   * Whether the grouping is the default: every tag root.
   */
  isDefaultGrouping: (grouping: EventGrouping) => boolean;
  /**
   * What a sort asks of a cell's groups: whether the API.
   */
  toGroupSort: (
    sorts: readonly GroupSort[] | undefined,
    roots: ReadonlyMap<string, number> | undefined,
  ) => CellGroupOrdering;
}
