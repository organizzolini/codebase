import { useCallback } from "react";

import { WEEKDAY_LABELS } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import {
  COLOR_PALETTE,
  HOURS,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.constants";
import { useEventGroupLabels } from "../../../../group-strip/use-event-group-labels/use-event-group-labels";

import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  ColorLegendEntry,
  LevelPainter,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";
import type { UsePaintValuesResult } from "./use-paint-values.types";

// 🧩 Hook

/**
 * Gives the paint values functions.
 */
export function usePaintValues(): UsePaintValuesResult {
  // 🪝 Hooks
  const { formatDerivedKey } = useEventGroupLabels();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The color at a position in the palette, which starts over after its last.
   */
  const pickColor = useCallback(
    (position: number): string =>
      String(COLOR_PALETTE[position % COLOR_PALETTE.length]),
    [],
  );

  /**
   * The color of a key from its own text, for a value with no place in a
   * legend.
   */
  const hashColor = useCallback(
    (key: string): string => {
      let hash = 0;

      for (const character of key) {
        hash =
          (hash * 31 + Number(character.codePointAt(0))) %
          COLOR_PALETTE.length ** 4;
      }

      return pickColor(hash);
    },
    [pickColor],
  );

  /**
   * The values of a derived field known ahead, each with the next color: weekdays and hours; periods have too many to list.
   */
  const listValues = useCallback(
    (field: EventGroupField): ColorLegendEntry[] => {
      const keys: { key: string; label: string }[] = [];

      switch (field.id) {
        case "end-hour":
        case "hour": {
          for (const hour of HOURS) {
            keys.push({ key: hour, label: formatDerivedKey("hour", hour) });
          }

          break;
        }
        case "end-weekday":
        case "weekday": {
          for (const [day, label] of WEEKDAY_LABELS.entries()) {
            keys.push({ key: String(day), label });
          }

          break;
        }
        // No default
      }

      const legend: ColorLegendEntry[] = [];

      for (const [position, entry] of keys.entries()) {
        legend.push({ ...entry, color: pickColor(position), depth: 0 });
      }

      return legend;
    },
    [formatDerivedKey, pickColor],
  );

  /**
   * Colors a derived field by value, reading the keys at the level's index.
   */
  const paintValues = useCallback(
    (field: EventGroupField, index: number): LevelPainter => {
      const legend = listValues(field);

      return {
        colorOf: (event) => {
          const keys = event.groups[index] ?? [];

          for (const entry of legend) {
            if (keys.some(({ key }) => key === entry.key)) {
              return entry.color;
            }
          }

          // A value with no place in a legend, such as one year of many, gets a
          // color from its own text.
          const [first] = keys;

          return legend.length === 0 && first !== undefined
            ? hashColor(first.key)
            : null;
        },
        legend,
        tops: 0,
      };
    },
    [hashColor, listValues],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { paintValues };
}
