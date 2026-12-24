import { useCallback } from "react";

import { COLOR_PALETTE } from "../../../../calendar-color-schemes.constants";

import type { EventGroupLevelInput } from "../../../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type {
  ColorLegendEntry,
  LevelPainter,
} from "../../../../calendar-color-schemes.types";
import type { UsePaintTagsResult } from "./use-paint-tags.types";

// 🧩 Hook

/**
 * Gives each value a level groups by a palette color.
 */
export function usePaintTags(): UsePaintTagsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Gives each value a level groups by the next palette color.
   */
  const paintTags = useCallback(
    (
      level: EventGroupLevelInput,
      field: EventGroupField,
      offset: number,
    ): LevelPainter => {
      const picked = new Set(level.tags);
      const colors = new Map<string, string>();
      const legend: ColorLegendEntry[] = [];

      for (const option of field.options) {
        if (picked.size > 0 && !picked.has(option.value)) {
          continue;
        }

        const color = String(
          COLOR_PALETTE[(offset + colors.size) % COLOR_PALETTE.length],
        );

        colors.set(option.value, color);
        legend.push({ color, key: option.value, label: option.label });
      }

      return {
        colorOf: (event) => {
          for (const tag of event.tags) {
            const color = colors.get(tag.id);

            if (color !== undefined) {
              return color;
            }
          }

          return null;
        },
        legend,
        tops: colors.size,
      };
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { paintTags };
}
