import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * What group keeping gives.
 */
export interface UseGroupKeepingResult {
  /**
   * The icon of each grouping level's field, for a derived field.
   */
  getLevelIcons: (levelsKey: string) => (string | undefined)[];
  /**
   * Every group the API listed, by id, with its count.
   */
  indexListedCounts: (
    listed: readonly GroupOrder[],
  ) => Map<string, number | undefined>;
  /**
   * The groups the API listed on the page.
   */
  keepListedGroups: (
    groups: readonly EventGroupNode[],
    listed: null | readonly GroupOrder[] | undefined,
  ) => EventGroupNode[];
  /**
   * The table's data by value, so the pages loaded stay.
   */
  toResetKey: (
    data: Readonly<{
      anchor: Date;
      first: string;
      grouping: unknown;
      idsKey: string;
      last: string;
      listed: readonly CalendarEventRecord[];
      sort: unknown;
      timeZone: string;
    }>,
  ) => string;
}
