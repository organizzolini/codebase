import { createElement, useCallback, useMemo } from "react";

import { EventGroupTimeline } from "../../../../components/event-group-timeline/event-group-timeline";

import type { EventGroupLevelInput } from "../../../../../../../../../../graphql/generated/operations";
import type { UseLevelIconsResult } from "../../../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-level-icons/use-level-icons.types";
import type { TimelineGroup } from "../../../../layout-timeline.types";
import type { UseRowLabelsResult } from "./use-row-labels.types";
import type { GanttResource } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Gives the renderer of the rows' names, each led by its icon, tinted with its group's color, and a group's a caret toggle.
 */
export function useRowLabels(
  groups: ReadonlyMap<string, TimelineGroup>,
  grouping: readonly EventGroupLevelInput[],
  controls: Readonly<{
    getLevelIcons: UseLevelIconsResult["getLevelIcons"];
    onToggle: (id: string) => void;
  }>,
): UseRowLabelsResult {
  const { getLevelIcons, onToggle } = controls;

  // 🪝 Hooks

  // 🏗 Setup
  const fieldsKey = grouping.map((level) => level.field).join("|");

  // 💪 Handlers
  /**
   * Renders row names: icon first, group-tinted, a group's with a caret toggle.
   */
  const createRowLabelRenderer = useCallback(
    (
      rowGroups: ReadonlyMap<string, TimelineGroup>,
      levelIcons: readonly (string | undefined)[],
      toggle: (id: string) => void,
    ): ((properties: {
      collapsed: boolean;
      isGroup: boolean;
      resource: GanttResource;
    }) => ReactNode) =>
      ({ collapsed, isGroup, resource }) => {
        const group = rowGroups.get(resource.id);

        return createElement(EventGroupTimeline, {
          collapsed,
          color: group?.color,
          fallback: group?.fallback,
          icon: group === undefined ? undefined : levelIcons[group.level],
          onToggle:
            isGroup && group !== undefined
              ? () => toggle(resource.id)
              : undefined,
          tagId: group?.key ?? undefined,
          title: resource.title,
        });
      },
    [],
  );

  // ♻️ Lifecycle
  const renderLabel = useMemo(
    () => createRowLabelRenderer(groups, getLevelIcons(fieldsKey), onToggle),
    [createRowLabelRenderer, fieldsKey, getLevelIcons, groups, onToggle],
  );

  // 🎁 Result
  return { renderLabel };
}
