import { useMemo } from "react";

import { createEventGroupFields } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useColorSchemes } from "./hooks/use-color-schemes/use-color-schemes";
import { useEventColors } from "./hooks/use-event-colors/use-event-colors";

import type {
  UseGroupColoringsProperties,
  UseGroupColoringsResult,
} from "./use-group-colorings.types";

// 🧩 Hook

/**
 * Colors the events by the first grouping level's scheme, and the groups by its legend.
 */
export function useGroupColorings(
  properties: Readonly<UseGroupColoringsProperties>,
): UseGroupColoringsResult {
  const { colors, events: loadedEvents, facets, grouping } = properties;

  // 🪝 Hooks
  const { colorEvents } = useEventColors();
  const { createColorScheme } = useColorSchemes();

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
