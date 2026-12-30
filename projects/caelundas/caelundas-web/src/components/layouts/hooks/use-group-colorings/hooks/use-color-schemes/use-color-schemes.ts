import { useCallback } from "react";

import { EVENT_COLOR_RULES } from "../../calendar-colors.constants";
import { useEventColors } from "../use-event-colors/use-event-colors";

import { usePaintAttributes } from "./hooks/use-paint-attributes/use-paint-attributes";
import { usePaintValues } from "./hooks/use-paint-values/use-paint-values";

import type { FacetsGrouping } from "../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type {
  ColorScheme,
  FacetPainter,
} from "../../calendar-color-schemes.types";
import type { UseColorSchemesResult } from "./use-color-schemes.types";

// 🧩 Hook

/**
 * Gives the color scheme of a grouping: each value of a facet takes a palette color.
 */
export function useColorSchemes(): UseColorSchemesResult {
  // 🪝 Hooks
  const { paintValues } = usePaintValues();
  const { paintAttributes } = usePaintAttributes();
  const { getEventColor } = useEventColors();

  // 🏗 Setup

  // 💪 Handlers
  const createColorScheme = useCallback(
    (
      grouping: FacetsGrouping,
      fields: readonly EventGroupField[],
    ): ColorScheme => {
      const painters: FacetPainter[] = [];
      let used = 0;

      // A loop rather than callbacks keeps the call stacks shallow.
      for (const facet of grouping.facets) {
        for (const field of fields) {
          if (field.id !== facet) continue;

          const painter = field.isDerived
            ? paintValues(field)
            : paintAttributes(field, used);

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
    [getEventColor, paintAttributes, paintValues],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { createColorScheme };
}
