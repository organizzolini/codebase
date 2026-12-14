import { useCallback, useMemo } from "react";

import { createEventGroupFields } from "../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities";

import type {
  UseLayoutCalendarGroupsProperties,
  UseLayoutCalendarGroupsResult,
} from "./use-layout-calendar-groups.types";

// 🧩 Hook

/**
 * Gives the cells what they share: the groups read, which of them are open, how to open them, and the fields that name the groups of loaded events.
 */
export function useLayoutCalendarGroups(
  properties: Readonly<UseLayoutCalendarGroupsProperties>,
): UseLayoutCalendarGroupsResult {
  const { colorOf, dispatch, expanded, facets, groupColors, grouping, groups } =
    properties;

  // 🪝 Hooks
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);
  // What is open changes when groups open, so neither handler follows it, or what opens groups on a change would open them again.
  const open = useCallback(
    (ids: readonly string[], base?: ReadonlySet<string>): void => {
      dispatch({ base, ids, type: "open" });
    },
    [dispatch],
  );
  const toggle = useCallback(
    (id: string): void => {
      dispatch({ id, type: "toggle" });
    },
    [dispatch],
  );
  const value = useMemo(
    () => ({
      colorOf,
      expanded,
      fields,
      groupColors,
      grouping,
      groups,
      open,
      toggle,
    }),
    [colorOf, expanded, fields, groupColors, grouping, groups, open, toggle],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { value };
}
