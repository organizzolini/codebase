import { use, useCallback } from "react";

import { isOpenAt } from "../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";
import { CalendarGroupsContext } from "../../layout-calendar.constants";

import type { EventGroupNode } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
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
    isEveryOpen &&= areGroupsOpen(expanded, place, groups ?? []);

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

// 🔏 Private Functions

/**
 * Whether every group is open in a place, and every subgroup in it, so a click on one partly open opens the rest.
 */
function areGroupsOpen(
  expanded: ReadonlySet<string>,
  place: string,
  groups: readonly EventGroupNode[],
): boolean {
  const unchecked = [...groups];

  // A loop rather than a recursion keeps the call stacks shallow.
  for (const { children, id, level, pending } of unchecked) {
    // Subgroups still to be read are open only where their whole level is.
    const isRestOpen =
      pending?.kind !== "groups" ||
      isOpenAt(expanded, place, `${id}/${String(level + 1)}:*`);

    if (!isRestOpen || !isOpenAt(expanded, place, id)) {
      return false;
    }

    unchecked.push(...children);
  }

  return true;
}
