import { use, useCallback } from "react";

import { isOpenAt } from "../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";
import { CalendarGroupsContext } from "../../layout-calendar.constants";

import type {
  DrawnPlace,
  UsePlaceOpeningResult,
} from "./use-place-opening.types";

// 🧩 Hook

/**
 * Tells whether every group a button heads is open, and opens or closes them all.
 */
export function usePlaceOpening(
  drawn: readonly DrawnPlace[],
): UsePlaceOpeningResult {
  // 🪝 Hooks
  const { expanded, setPlaces } = use(CalendarGroupsContext);

  // 🏗 Setup
  const places: string[] = [];
  let isEveryOpen = true;

  // Loops rather than callbacks keep the call stacks shallow.
  for (const { groups, place } of drawn) {
    const unchecked = [...(groups ?? [])];

    // An open card's own cards count too, so one opened by hand opens the rest.
    for (const group of unchecked) {
      isEveryOpen &&= isOpenAt(expanded, place, group.id);
      unchecked.push(...group.children);
    }

    if (groups !== null && groups.length > 0) {
      places.push(place);
    }
  }

  const isOpen = places.length === 0 ? undefined : isEveryOpen;

  // 💪 Handlers
  const toggle = useCallback((): void => {
    if (isOpen !== undefined) {
      setPlaces(places, !isOpen);
    }
  }, [isOpen, places, setPlaces]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { isOpen, toggle };
}
