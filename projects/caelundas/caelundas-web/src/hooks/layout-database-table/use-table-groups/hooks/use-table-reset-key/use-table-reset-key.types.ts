import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * What table reset key gives.
 */
export interface UseTableResetKeyResult {
  /**
   * The table's data by value, so loaded pages are kept.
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
