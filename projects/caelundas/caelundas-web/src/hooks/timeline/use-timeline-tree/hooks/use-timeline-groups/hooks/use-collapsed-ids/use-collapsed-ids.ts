import { useMemo } from "react";

import { ID_SEPARATOR } from "../../use-timeline-groups.constants";

import type { TimelineRows } from "../../../../../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type { TimelineGroupList } from "../../use-timeline-groups.types";
import type { UseCollapsedIdsResult } from "./use-collapsed-ids.types";
import type { GanttResource } from "@codebase/presentation";

// 🧩 Hook

/**
 * Lists the collapsed and toggled group ids.
 */
export function useCollapsedIds(rows: TimelineRows): UseCollapsedIdsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The group rows of a timeline. */
    const listTimelineGroups = (source: TimelineRows): TimelineGroupList => {
      const groupIds: string[] = [];
      const groupLevels: number[] = [];

      for (const [id, group] of source.groups) {
        groupIds.push(id);
        groupLevels.push(group.level);
      }

      const firstPath: string[] = [];

      for (
        let row: GanttResource | undefined = source.resources[0];
        row !== undefined && source.groups.has(row.id);
        row = row.children?.[0]
      ) {
        firstPath.push(row.id);
      }

      return { firstPath, groupIds, groupLevels };
    };
    /** The ids in one list and not the other. */
    const getToggledIds = (
      before: readonly string[],
      after: readonly string[],
    ): string[] => {
      const kept = new Set(before);
      const next = new Set(after);

      return [
        ...before.filter((id) => !next.has(id)),
        ...after.filter((id) => !kept.has(id)),
      ];
    };
    /**
     * The group rows that are closed: every one not open.
     */
    const getCollapsedIds = (
      ids: readonly string[],
      expanded: ReadonlySet<string>,
    ): string[] => {
      return ids.filter((id) => !expanded.has(id));
    };

    return { getCollapsedIds, getToggledIds, listTimelineGroups };
  }, []);

  const { idsKey, levelsKey, pathKey } = useMemo(() => {
    const list = result.listTimelineGroups(rows);

    return {
      idsKey: list.groupIds.join(ID_SEPARATOR),
      levelsKey: list.groupLevels.join(ID_SEPARATOR),
      pathKey: list.firstPath.join(ID_SEPARATOR),
    };
  }, [result, rows]);
  // The ids as lists again, made anew only when they differ, so the reset fires on a real change and not on every new array.
  const { firstPath, groupIds, groupLevels } = useMemo(
    () => ({
      firstPath: pathKey === "" ? [] : pathKey.split(ID_SEPARATOR),
      groupIds: idsKey === "" ? [] : idsKey.split(ID_SEPARATOR),
      groupLevels:
        levelsKey === "" ? [] : levelsKey.split(ID_SEPARATOR).map(Number),
    }),
    [idsKey, levelsKey, pathKey],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result, firstPath, groupIds, groupLevels };
}
