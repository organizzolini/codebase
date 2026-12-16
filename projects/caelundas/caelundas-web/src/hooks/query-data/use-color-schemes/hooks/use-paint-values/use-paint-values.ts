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
 * Colors a derived field's values from the palette, or by hash when the legend lacks them.
 */
export function usePaintValues(): UsePaintValuesResult {
  // 🪝 Hooks
  const { formatDerivedKey } = useEventGroupLabels();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The palette color at a position, wrapping past the last.
   */
  const pickColor = useCallback(
    (position: number): string =>
      String(COLOR_PALETTE[position % COLOR_PALETTE.length]),
    [],
  );

  /**
   * A color hashed from a key's text, for values outside the legend.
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
   * A derived field's known values, each the next color; periods excluded.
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
   * Colors a derived field by value, keys read at the level's index.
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
