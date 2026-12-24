import { useCallback } from "react";

import {
  defaultGroup,
  isDefaultGroup,
} from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { EVENT_COLOR_RULES } from "../../calendar-colors.constants";
import { useEventColors } from "../use-event-colors/use-event-colors";

import { usePaintNode } from "./hooks/use-paint-node/use-paint-node";
import { usePaintTagRoots } from "./hooks/use-paint-tag-roots/use-paint-tag-roots";
import { usePaintTags } from "./hooks/use-paint-tags/use-paint-tags";
import { usePaintValues } from "./hooks/use-paint-values/use-paint-values";
import { useTagOption } from "./hooks/use-tag-option/use-tag-option";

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
 * Gives the color scheme of a grouping: first-level tags take palette colors, deeper tags derive from them.
 */
export function useColorSchemes(): UseColorSchemesResult {
  // 🪝 Hooks
  const { paintValues } = usePaintValues();
  const { paintNode } = usePaintNode();
  const { paintTags } = usePaintTags(paintNode);
  const { paintTagRoots } = usePaintTagRoots(paintNode);
  const { getEventColor } = useEventColors();
  const { readDepth } = useTagOption();

  // 🏗 Setup

  // 💪 Handlers
  const createColorScheme = useCallback(
    (
      grouping: EventGrouping,
      fields: readonly EventGroupField[],
    ): ColorScheme => {
      const painters: LevelPainter[] = [];
      const standard = defaultGroup(fields);
      // The default colors by root; its deeper levels hold every root's tags.
      const isDefault = isDefaultGroup(grouping, standard);
      const levels = isDefault ? grouping.slice(0, 1) : grouping;
      let offset = 0;

      for (const { field, level } of listPaints(levels, fields, isDefault)) {
        const painter = field
          ? field.options.length > 0
            ? paintTags(level, field, { offset, readDepth })
            : paintValues(field)
          : paintTagRoots(fields, { offset, readDepth });

        offset += painter.tops;
        painters.push(painter);
      }

      if (painters[0] === undefined) {
        return {
          colorOf: getEventColor,
          legend: EVENT_COLOR_RULES.map((rule) => ({
            color: rule.color,
            depth: 0,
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
    [getEventColor, paintTagRoots, paintTags, paintValues, readDepth],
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
 * The levels that paint, each with its one field; none of those for tag roots. Each field, and the roots, paints once.
 */
function listPaints(
  levels: EventGrouping,
  fields: readonly EventGroupField[],
  isDefault: boolean,
): LevelPaint[] {
  const paints: LevelPaint[] = [];
  const seen = new Set<string>();

  if (isDefault) {
    return levels.map((level) => ({ field: undefined, level }));
  }

  // Loops rather than callbacks keep the call stacks shallow.
  for (const level of levels) {
    const named = listNamedFields(level, fields);
    // A level over several roots colors by the roots.
    const field = named.length > 1 ? undefined : named[0];
    const key = named.length > 1 ? "" : field?.id;

    if (key !== undefined && !seen.has(key)) {
      seen.add(key);
      paints.push({ field, level });
    }
  }

  return paints;
}
