import { useMemo } from "react";

import { isMetricView } from "../../../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.utilities";
import { COLOR_HINT } from "../../../../../components/calendar-query/calendar-group-strip/calendar-group-strip.constants";

import type { EventFacetValue } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { CalendarViewName } from "../../../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseLevelLabelResult } from "./use-level-label.types";

// 🧩 Hook

/**
 * Names and labels the levels of a group.
 */
export function useLevelLabel(): UseLevelLabelResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The label, then the names of the tags found.
     */
    const nameTags = (
      label: string,
      values: readonly EventFacetValue[],
      tags: readonly string[],
    ): string => {
      const names = new Set<string>();

      // A loop rather than a callback keeps the call stacks shallow.
      for (const value of values) {
        if (tags.includes(value.id)) {
          names.add(value.name);
        }
      }

      return names.size === 0 ? label : `${label} › ${[...names].join(", ")}`;
    };
    /**
     * The name a level's chip shows: its field's label.
     */
    const labelGroupLevel = (
      level: EventGroupLevel,
      fields: readonly EventGroupField[],
    ): string => {
      const field = fields.find((candidate) => candidate.id === level.field);
      const label = field?.label ?? level.field;
      const parent = field?.nodes.find((node) => node.id === level.parent);

      if (level.tags !== undefined && field !== undefined) {
        return nameTags(label, field.values, level.tags);
      }

      return parent === undefined ? label : `${label} › ${parent.name}`;
    };
    /**
     * Whether a view has groups of rows to open and close.
     */
    const hasGroupRows = (view: CalendarViewName): boolean => {
      return view === "table" || view === "timeline" || isMetricView(view);
    };
    /**
     * What the strip says where the first group only colors.
     */
    const getGroupHint = (view: CalendarViewName): string | undefined => {
      return hasGroupRows(view) ? undefined : COLOR_HINT;
    };

    return { getGroupHint, hasGroupRows, labelGroupLevel };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
