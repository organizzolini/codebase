import { useCallback } from "react";

import { ALL_TAGS_FIELD } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.constants";
import { EVENT_COLOR_RULES } from "../../../components/querying/query-bar/components/query-data/components/data-colors/calendar-colors.constants";
import { useTagOption } from "../../controls/use-tag-option/use-tag-option";
import { useEventColors } from "../use-event-colors/use-event-colors";

import { usePaintNode } from "./hooks/use-paint-node/use-paint-node";
import { usePaintTagRoots } from "./hooks/use-paint-tag-roots/use-paint-tag-roots";
import { usePaintTags } from "./hooks/use-paint-tags/use-paint-tags";
import { usePaintValues } from "./hooks/use-paint-values/use-paint-values";

import type { EventGroupField } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  ColorScheme,
  LevelPainter,
} from "../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type { UseCalendarColorSchemesResult } from "./use-calendar-color-schemes.types";

// 🧩 Hook

/**
 * Gives the color scheme of a grouping: first-level tags take palette colors, deeper tags derive from them.
 */
export function useCalendarColorSchemes(): UseCalendarColorSchemesResult {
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
      grouping: readonly EventGroupLevelInput[],
      fields: readonly EventGroupField[],
    ): ColorScheme => {
      const painters: LevelPainter[] = [];
      const seen = new Set<string>();
      let used = 0;

      for (const [index, level] of grouping.entries()) {
        const field = fields.find((candidate) => candidate.id === level.field);
        let painter: LevelPainter | undefined;

        // The levels over every root's tags color by the roots, in the first.
        if (level.field === ALL_TAGS_FIELD) {
          painter = paintTagRoots(fields, level, { offset: used, readDepth });
        } else if (field !== undefined && !seen.has(field.id)) {
          seen.add(field.id);
          painter =
            field.options.length > 0
              ? paintTags(level, field, { offset: used, readDepth })
              : paintValues(field, index);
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
