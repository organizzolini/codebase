import type {
  CalendarEventGroup,
  CalendarGroupReference,
  CellGroupOrdering,
} from "../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What calendar groups gives.
 */
export interface UseCalendarGroupsResult {
  /**
   * Names the group an event falls under; each falls under.
   */
  createGroupOf: (
    grouping: readonly EventGroupLevelInput[],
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
        grouping: readonly EventGroupLevelInput[];
        level?: number;
      }
    >,
  ) => CalendarEventGroup[];
  /**
   * Whether the grouping is the default: every tag root.
   */
  isDefaultGrouping: (grouping: readonly EventGroupLevelInput[]) => boolean;
  /**
   * What a sort asks of a cell's groups: whether the API.
   */
  toGroupSort: (
    sorts: readonly QuerySortLevel[] | undefined,
    roots: ReadonlyMap<string, number> | undefined,
  ) => CellGroupOrdering;
}
