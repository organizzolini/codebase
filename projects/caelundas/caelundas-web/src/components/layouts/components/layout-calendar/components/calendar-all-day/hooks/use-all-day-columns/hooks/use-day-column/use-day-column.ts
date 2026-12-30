import { useCallback } from "react";

import { useOpenPlaces } from "../../../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places";
import { listThroughSpans } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";

import type {
  UseDayColumnProperties,
  UseDayColumnResult,
} from "./use-day-column.types";

// 🧩 Hook

/**
 * Builds a day's column of the all-day row, for the row and the day's heading alike.
 */
export function useDayColumn(
  properties: Readonly<UseDayColumnProperties>,
): UseDayColumnResult {
  const { toSpanGroups } = properties;

  // 🪝 Hooks
  const { toPlace } = useOpenPlaces();

  // 🏗 Setup
  const toColumn = useCallback<UseDayColumnResult["toColumn"]>(
    (day, { first, last }) => {
      const place = toPlace("all-day", day);
      const [span] = listThroughSpans([day, day]);
      // One day has no week to leave out.
      const leftOut =
        first === last ? undefined : listThroughSpans([first, last]).at(-1);

      return {
        day,
        groups:
          span === undefined ? null : toSpanGroups({ leftOut, place, span }),
        place,
      };
    },
    [toPlace, toSpanGroups],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toColumn };
}
