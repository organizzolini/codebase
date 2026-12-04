import { useMemo } from "react";

import { EVENT_COLOR_RULES } from "../../../components/calendar-display/events-calendar/components/calendar-colors/calendar-colors.constants";
import { ALL_TAGS_FIELD } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.constants";
import { createEventGroupFields } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities";
import { useGroupRow } from "../../table-groups/use-group-row/use-group-row";
import { useEventColors } from "../use-event-colors/use-event-colors";

import { useRootPainter } from "./hooks/use-root-painter/use-root-painter";
import { useTagPainter } from "./hooks/use-tag-painter/use-tag-painter";

import type {
  ColorScheme,
  LevelPainter,
} from "../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  PaintedEvents,
  PaintOptions,
  UseColorSchemeResult,
} from "./use-color-scheme.types";

// 🧩 Hook

/**
 * Colors events by grouping.
 */
export function useColorScheme(): UseColorSchemeResult {
  // 🪝 Hooks
  const { paintRoots } = useRootPainter();
  const { paintTags, paintValues } = useTagPainter();

  const { colorEvents, getEventColor } = useEventColors();
  const { createGroupColors } = useGroupRow();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const createColorScheme = (
      grouping: readonly EventGroupLevel[],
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
          painter = paintRoots(fields, used, level);
        } else if (field !== undefined && !seen.has(field.id)) {
          seen.add(field.id);
          painter =
            field.options.length > 0
              ? paintTags(level, field, used)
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
    };

    const paintEvents = (
      events: readonly CalendarEventRecord[],
      options: PaintOptions,
    ): PaintedEvents => {
      const { colors, facets, grouping } = options;
      const scheme = createColorScheme(
        grouping,
        createEventGroupFields(facets),
      );

      return {
        events: colorEvents(events, colors, scheme.colorOf),
        groupColors: colors ? createGroupColors(scheme.legend) : undefined,
      };
    };

    return { createColorScheme, paintEvents };
  }, [
    colorEvents,
    createGroupColors,
    getEventColor,
    paintRoots,
    paintTags,
    paintValues,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
