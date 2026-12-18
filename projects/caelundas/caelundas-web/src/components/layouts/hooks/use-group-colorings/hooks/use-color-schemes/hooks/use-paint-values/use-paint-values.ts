import { useCallback } from "react";

import { WEEKDAY_LABELS } from "../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { readGroupKeys } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-group-keys.utilities";
import { EMPTY_TAG_TREE } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.constants";
import {
  COLOR_PALETTE,
  HOURS,
} from "../../../../calendar-color-schemes.constants";

import { useEventGroupLabels } from "./hooks/use-event-group-labels/use-event-group-labels";

import type { EventGroupField } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type {
  ColorLegendEntry,
  LevelPainter,
} from "../../../../calendar-color-schemes.types";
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
      const normalized = field.id.replace("-", "_");
      const prefix = normalized.startsWith("end_") ? "end_" : "";
      const period = normalized.slice(prefix.length);
      const keys: { key: string; label: string }[] = [];

      if (period === "hour") {
        for (const hour of HOURS) {
          keys.push({
            key: `${prefix}hour_${hour}`,
            label: formatDerivedKey("hour", hour),
          });
        }
      } else if (period === "weekday") {
        for (const [day, label] of WEEKDAY_LABELS.entries()) {
          keys.push({ key: `${prefix}weekday_${String(day)}`, label });
        }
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
   * Colors a derived field by value, computing keys on the client.
   */
  const paintValues = useCallback(
    (field: EventGroupField): LevelPainter => {
      const legend = listValues(field);
      const level = [field.id];

      return {
        colorOf: (event) => {
          const keys = readGroupKeys(event, level, EMPTY_TAG_TREE);

          for (const entry of legend) {
            if (keys.includes(entry.key)) {
              return entry.color;
            }
          }

          // A value with no place in a legend, such as one year of many, gets a
          // color from its own text.
          const [first] = keys;

          return legend.length === 0 && first !== undefined
            ? hashColor(first)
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
