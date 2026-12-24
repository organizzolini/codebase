import { useCallback } from "react";

import { EVENT_COLOR_RULES } from "../../calendar-colors.constants";
import { useEventColors } from "../use-event-colors/use-event-colors";

import { usePaintTags } from "./hooks/use-paint-tags/use-paint-tags";
import { usePaintValues } from "./hooks/use-paint-values/use-paint-values";

import type { EventGroupLevelInput } from "../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type {
  ColorScheme,
  LevelPainter,
} from "../../calendar-color-schemes.types";
import type { UseColorSchemesResult } from "./use-color-schemes.types";

// 🧩 Hook

/**
 * Gives the color scheme of a grouping: each value of a level takes a palette color.
 */
export function useColorSchemes(): UseColorSchemesResult {
  // 🪝 Hooks
  const { paintValues } = usePaintValues();
  const { paintTags } = usePaintTags();
  const { getEventColor } = useEventColors();

  // 🏗 Setup

  // 💪 Handlers
  const createColorScheme = useCallback(
    (
      grouping: readonly EventGroupLevelInput[],
      fields: readonly EventGroupField[],
    ): ColorScheme => {
      const painters: LevelPainter[] = [];
      const seen = new Set<string>();
      let used = 0;

      for (const level of grouping) {
        const field = fields.find((candidate) => candidate.id === level.field);
        let painter: LevelPainter | undefined;

        if (field !== undefined && !seen.has(field.id)) {
          seen.add(field.id);
          painter =
            field.options.length > 0
              ? paintTags(level, field, used)
              : paintValues(field);
        }

        if (painter !== undefined) {
          used += painter.tops;
          painters.push(painter);
        }
      }

      if (painters[0] === undefined) {
        return {
          colorOf: getEventColor,
          legend: EVENT_COLOR_RULES.map((rule) => ({
            color: rule.color,
            key: rule.path,
            label: rule.label,
          })),
        };
      }

      return {
        colorOf: (event) => {
          for (const painter of painters) {
            const color = painter.colorOf(event);

            if (color !== null) {
              return color;
            }
          }

          return getEventColor(event);
        },
        legend: painters[0].legend,
      };
    },
    [getEventColor, paintTags, paintValues],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { createColorScheme };
}
