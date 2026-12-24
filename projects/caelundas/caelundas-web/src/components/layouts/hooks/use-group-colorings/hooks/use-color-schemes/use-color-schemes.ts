import { useCallback } from "react";

import { EVENT_COLOR_RULES } from "../../calendar-colors.constants";
import { useEventColors } from "../use-event-colors/use-event-colors";

import { usePaintTags } from "./hooks/use-paint-tags/use-paint-tags";
import { usePaintValues } from "./hooks/use-paint-values/use-paint-values";

import type { EventGrouping } from "../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type {
  ColorScheme,
  LevelPainter,
} from "../../calendar-color-schemes.types";
import type {
  LevelPaint,
  UseColorSchemesResult,
} from "./use-color-schemes.types";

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
      grouping: EventGrouping,
      fields: readonly EventGroupField[],
    ): ColorScheme => {
      const painters: LevelPainter[] = [];
      let used = 0;

      for (const { fields: painted, level } of listPaints(grouping, fields)) {
        const [field] = painted;
        const painter =
          field?.isDerived === true
            ? paintValues(field)
            : paintTags(level, painted, used);

        used += painter.tops;
        painters.push(painter);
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

// 🔏 Private Functions

/** The fields a level's slugs name or sit under. */
function listNamedFields(
  level: readonly string[],
  fields: readonly EventGroupField[],
): EventGroupField[] {
  const named: EventGroupField[] = [];

  // A date group is named by its underscored slug.
  for (const field of fields) {
    const ids = new Set([field.id, field.id.replace("-", "_")]);

    for (const value of field.values) ids.add(value.id);

    for (const slug of level) {
      if (ids.has(slug)) {
        named.push(field);
        break;
      }
    }
  }

  return named;
}

/**
 * The levels that paint, each with the fields it names; a field an earlier level painted alone paints once.
 */
function listPaints(
  levels: EventGrouping,
  fields: readonly EventGroupField[],
): LevelPaint[] {
  const paints: LevelPaint[] = [];
  const seen = new Set<string>();

  // Loops rather than callbacks keep the call stacks shallow.
  for (const level of levels) {
    const named = listNamedFields(level, fields);
    const key = JSON.stringify(named.map((field) => field.id));

    if (named.length > 0 && !seen.has(key)) {
      seen.add(key);
      paints.push({ fields: named, level });
    }
  }

  return paints;
}
