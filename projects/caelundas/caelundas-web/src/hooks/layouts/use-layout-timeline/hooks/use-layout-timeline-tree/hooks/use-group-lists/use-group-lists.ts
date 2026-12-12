import { useCallback, useMemo } from "react";

import { ID_SEPARATOR } from "../use-timeline-groups/use-timeline-groups.constants";

import type { TimelineRows } from "../../../../../../../components/layouts/layout-timeline/layout-timeline.types";
import type { TimelineGroupList } from "../use-timeline-groups/use-timeline-groups.types";
import type { UseGroupListsResult } from "./use-group-lists.types";
import type { GanttResource } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the group rows of a timeline, their levels, and the first path down them, each list made anew only when it differs.
 */
export function useGroupLists(rows: TimelineRows): UseGroupListsResult {
  // 🪝 Hooks
  // The group rows of a timeline, their levels, and the first path down them: the first group at each level.
  const listTimelineGroups = useCallback(
    (timelineRows: TimelineRows): TimelineGroupList => {
      const groupIds: string[] = [];
      const groupLevels: number[] = [];

      for (const [id, group] of timelineRows.groups) {
        groupIds.push(id);
        groupLevels.push(group.level);
      }

      const firstPath: string[] = [];

      for (
        let row: GanttResource | undefined = timelineRows.resources[0];
        row !== undefined && timelineRows.groups.has(row.id);
        row = row.children?.[0]
      ) {
        firstPath.push(row.id);
      }

      return { firstPath, groupIds, groupLevels };
    },
    [],
  );
  const { idsKey, levelsKey, pathKey } = useMemo(() => {
    const list = listTimelineGroups(rows);

    return {
      idsKey: list.groupIds.join(ID_SEPARATOR),
      levelsKey: list.groupLevels.join(ID_SEPARATOR),
      pathKey: list.firstPath.join(ID_SEPARATOR),
    };
  }, [listTimelineGroups, rows]);
  // The ids as lists again, made anew only when they differ, so the reset below fires on a real change and not on every new array.
  const { firstPath, groupIds, groupLevels } = useMemo(
    () => ({
      firstPath: pathKey === "" ? [] : pathKey.split(ID_SEPARATOR),
      groupIds: idsKey === "" ? [] : idsKey.split(ID_SEPARATOR),
      groupLevels:
        levelsKey === "" ? [] : levelsKey.split(ID_SEPARATOR).map(Number),
    }),
    [idsKey, levelsKey, pathKey],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { firstPath, groupIds, groupLevels };
}
