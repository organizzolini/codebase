import { useCallback, useMemo } from "react";

import { useKeptGroups } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-kept-groups/use-kept-groups";
import { createEventGroupFields } from "../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import type {
  UseLayoutCalendarGroupsProperties,
  UseLayoutCalendarGroupsResult,
} from "./use-layout-calendar-groups.types";

// 🧩 Hook

/**
 * Gives the cells what they share: the groups read, which are open, how to open them, and the fields naming loaded events' groups.
 */
export function useLayoutCalendarGroups(
  properties: Readonly<UseLayoutCalendarGroupsProperties>,
): UseLayoutCalendarGroupsResult {
  const {
    colorOf,
    dispatch,
    expanded,
    failed,
    groupColors,
    grouping,
    icons,
    spans,
    valuedAttributes,
  } = properties;

  // 🪝 Hooks
  // The groups last read stay drawn while a changed query reads its top facet again, so the cells stay in place.
  const { groups } = useKeptGroups(properties.groups);
  const fields = useMemo(
    () => createEventGroupFields(valuedAttributes),
    [valuedAttributes],
  );
  const setPlaces = useCallback(
    (places: readonly string[], isOpen: boolean): void => {
      dispatch({ isOpen, places, type: "place" });
    },
    [dispatch],
  );
  const toggle = useCallback(
    (place: string, id: string): void => {
      dispatch({ id, place, type: "toggle" });
    },
    [dispatch],
  );
  const value = useMemo(
    () => ({
      colorOf,
      expanded,
      failed,
      fields,
      groupColors,
      grouping,
      groups,
      icons,
      setPlaces,
      spans,
      toggle,
    }),
    [
      colorOf,
      expanded,
      failed,
      fields,
      groupColors,
      grouping,
      groups,
      icons,
      setPlaces,
      spans,
      toggle,
    ],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { value };
}
