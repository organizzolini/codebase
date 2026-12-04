import { createElement, useMemo } from "react";

import {
  COUNT_COLUMN_WIDTH,
  COUNT_PILL_CLASS_NAME,
} from "../../../components/calendar-display/calendar-timeline/calendar-timeline.constants";
import { TimelineRowLabel } from "../../../components/calendar-display/calendar-timeline/components/timeline-row-label/timeline-row-label";
import { DERIVED_GROUP_ICONS } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.constants";

import type { TimelineGroup } from "../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type { UseRowColumnsResult } from "./use-row-columns.types";
import type { GanttColumn, GanttResource } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * The timeline's tree panel: how its rows are named and counted.
 */
export function useRowColumns(): UseRowColumnsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * A renderer of the rows' names, each led by its icon, tinted with its group's color, and a group's a caret toggle.
     */
    const createRowLabelRenderer = (
      groups: ReadonlyMap<string, TimelineGroup>,
      levelIcons: readonly (string | undefined)[],
      onToggle: (id: string) => void,
    ): ((properties: {
      collapsed: boolean;
      isGroup: boolean;
      resource: GanttResource;
    }) => ReactNode) => {
      return ({ collapsed, isGroup, resource }) => {
        const group = groups.get(resource.id);

        return createElement(TimelineRowLabel, {
          collapsed,
          color: group?.color,
          fallback: group?.fallback,
          icon: group === undefined ? undefined : levelIcons[group.level],
          onToggle:
            isGroup && group !== undefined
              ? () => onToggle(resource.id)
              : undefined,
          tagId: group?.key ?? undefined,
          title: resource.title,
        });
      };
    };
    /**
     * The tree panel's one extra column: how many distinct events each row
     * holds.
     */
    const toCountColumns = (
      counts: ReadonlyMap<string, number>,
    ): GanttColumn[] => {
      return [
        {
          align: "end",
          id: "events",
          render: (context) => {
            const count = counts.get(context.resource.id);

            return count === undefined
              ? undefined
              : createElement(
                  "span",
                  { className: COUNT_PILL_CLASS_NAME },
                  count,
                );
          },
          title: "Events",
          width: COUNT_COLUMN_WIDTH,
        },
      ];
    };

    /**
     * The icon of each grouping level, where it has one.
     */
    const getLevelIcons = (levelsKey: string): (string | undefined)[] => {
      const derived = new Map(Object.entries(DERIVED_GROUP_ICONS));
      const icons: (string | undefined)[] = [];

      for (const field of levelsKey === "" ? [] : levelsKey.split("|")) {
        icons.push(derived.get(field));
      }

      return icons;
    };

    return { createRowLabelRenderer, getLevelIcons, toCountColumns };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
