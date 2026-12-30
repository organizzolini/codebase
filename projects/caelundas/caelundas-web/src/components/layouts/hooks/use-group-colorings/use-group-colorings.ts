import { useMemo } from "react";

import { createEventGroupFields } from "../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useColorSchemes } from "./hooks/use-color-schemes/use-color-schemes";
import { useEventColors } from "./hooks/use-event-colors/use-event-colors";

import type {
  UseGroupColoringsProperties,
  UseGroupColoringsResult,
} from "./use-group-colorings.types";

// 🧩 Hook

/**
 * Colors the events by the first grouping facet's scheme, and the groups by its legend.
 */
export function useGroupColorings(
  properties: Readonly<UseGroupColoringsProperties>,
): UseGroupColoringsResult {
  const {
    colors,
    events: loadedEvents,
    grouping,
    valuedAttributes,
  } = properties;

  // 🪝 Hooks
  const { colorEvents } = useEventColors();
  const { createColorScheme } = useColorSchemes();

  // 🏗 Setup
  const scheme = useMemo(
    () => createColorScheme(grouping, createEventGroupFields(valuedAttributes)),
    [createColorScheme, valuedAttributes, grouping],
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
