import { useMemo } from "react";

import { HOURS } from "../../../../../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.constants";
import { WEEKDAY_LABELS } from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.constants";

import type { ColorLegendEntry } from "../../../../../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";
import type { EventGroupField } from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  UseColorLegendProperties,
  UseColorLegendResult,
} from "./use-color-legend.types";

// 🧩 Hook

/**
 * Picks palette colors and lists the legend of a derived field.
 */
export function useColorLegend(
  properties: Readonly<UseColorLegendProperties>,
): UseColorLegendResult {
  // 🪝 Hooks
  const { formatDerivedKey, pickColor } = properties;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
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

    return { listValues, pickColor };
  }, [formatDerivedKey, pickColor]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
