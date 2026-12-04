import { useMemo } from "react";

import {
  COLOR_PALETTE,
  HOURS,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.constants";
import { WEEKDAY_LABELS } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.constants";
import { formatDerivedKey } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/components/event-group-labels/event-group-labels.utilities";

import type { ColorLegendEntry } from "../../../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";
import type { EventGroupField } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseColorPaletteResult } from "./use-color-palette.types";

// 🧩 Hook

/**
 * Picks colors from the palette, for tags and for values.
 */
export function useColorPalette(): UseColorPaletteResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const pickColor = (position: number): string => {
      return String(COLOR_PALETTE[position % COLOR_PALETTE.length]);
    };
    const hashColor = (key: string): string => {
      let hash = 0;

      for (const character of key) {
        hash =
          (hash * 31 + Number(character.codePointAt(0))) %
          COLOR_PALETTE.length ** 4;
      }

      return pickColor(hash);
    };
    const listValues = (field: EventGroupField): ColorLegendEntry[] => {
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
    };

    return { hashColor, listValues, pickColor };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
