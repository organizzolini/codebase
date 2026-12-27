import { useMemo } from "react";

import { useOpenPlaces } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places";

import type { EventSpan } from "../../../../../../../calendar-frame/events-api.types";
import type { UseBarPlacesResult } from "./use-bar-places.types";

// 🧩 Hook

/**
 * Names the places a month's bars draw: the month's, then each week's.
 */
export function useBarPlaces(
  month: Readonly<EventSpan>,
  weeks: readonly Readonly<{ span: EventSpan }>[],
): UseBarPlacesResult {
  // 🪝 Hooks
  const { toPlace } = useOpenPlaces();

  // 🏗 Setup
  const places = useMemo(
    () => [
      toPlace("month", month.first),
      ...weeks.map(({ span }) => toPlace("week", span.first)),
    ],
    [month, toPlace, weeks],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { places };
}
