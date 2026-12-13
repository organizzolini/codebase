import { useMemo } from "react";

import { createEventGroupFields } from "../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities";
import { useCalendarColorSchemes } from "../use-calendar-color-schemes/use-calendar-color-schemes";
import { useEventColors } from "../use-event-colors/use-event-colors";

import type {
  UseCalendarColoringsProperties,
  UseCalendarColoringsResult,
} from "./use-calendar-colorings.types";

// 🧩 Hook

/**
 * Colors the events by the first grouping level's scheme, and the groups by its legend.
 */
export function useCalendarColorings(
  properties: Readonly<UseCalendarColoringsProperties>,
): UseCalendarColoringsResult {
  const { colors, events: loadedEvents, facets, grouping } = properties;

  // 🪝 Hooks
  const { colorEvents } = useEventColors();
  const { createColorScheme } = useCalendarColorSchemes();

  // 🏗 Setup
  const scheme = useMemo(
    () => createColorScheme(grouping, createEventGroupFields(facets)),
    [createColorScheme, facets, grouping],
  );
  const groupColors = useMemo(
    () =>
      colors
        ? new Map(scheme.legend.map((entry) => [entry.key, entry.color]))
        : undefined,
    [colors, scheme],
  );
  const colorOf = colors ? scheme.colorOf : undefined;
  const events = useMemo(
    () => colorEvents(loadedEvents, colors, scheme.colorOf),
    [colorEvents, colors, loadedEvents, scheme],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { colorOf, events, groupColors, scheme };
}
