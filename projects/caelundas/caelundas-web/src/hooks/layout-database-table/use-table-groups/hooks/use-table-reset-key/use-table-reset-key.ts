import { useCallback } from "react";

import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseTableResetKeyResult } from "./use-table-reset-key.types";

// 🧩 Hook

/**
 * Keys the table's data by value.
 */
export function useTableResetKey(): UseTableResetKeyResult {
  // 🪝 Hooks

  // 🏗 Setup
  // The table's data by value, so the pages loaded stay when the same data is made anew.
  const toResetKey = useCallback(
    (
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
    ): string =>
      [
        data.anchor.getTime(),
        data.first,
        data.last,
        data.timeZone,
        data.listed.length,
        data.listed[0]?.id,
        data.listed.at(-1)?.id,
        JSON.stringify(data.grouping),
        JSON.stringify(data.sort),
        data.idsKey,
      ].join("|"),
    [],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toResetKey };
}
