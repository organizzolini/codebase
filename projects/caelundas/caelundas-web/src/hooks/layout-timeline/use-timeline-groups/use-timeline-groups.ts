import { createElement, use, useEffect, useMemo, useReducer } from "react";

import { EventGroupTimeline } from "../../../components/events/event-group-timeline/event-group-timeline";
import { useTableGroups } from "../../layout-database/use-table-groups/use-table-groups";
import {
  INITIAL_LAYOUT_GROUPS,
  LayoutGroupsContext,
} from "../../layouts/use-layout-group-expansion/use-layout-group-expansion.constants";
import { useLayoutGroupsState } from "../../layouts/use-layout-groups-state/use-layout-groups-state";

import { ID_SEPARATOR } from "./use-timeline-groups.constants";

import type {
  TimelineGroup,
  TimelineRows,
} from "../../../components/layouts/layout-timeline/layout-timeline.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type {
  TimelineGroupList,
  UseTimelineGroupsResult,
} from "./use-timeline-groups.types";
import type { GanttResource } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Registers the timeline's groups with the shared state the pills act on, and closes the rows it says; the first path starts open.
 */
export function useTimelineGroups(
  rows: TimelineRows,
  grouping: readonly EventGroupLevelInput[],
): UseTimelineGroupsResult {
  // 🪝 Hooks
  const { reduceLayoutGroups } = useLayoutGroupsState();
  const { getLevelIcons } = useTableGroups();
  const shared = use(LayoutGroupsContext);
  const [own, dispatchOwn] = useReducer(
    reduceLayoutGroups,
    INITIAL_LAYOUT_GROUPS,
  );
  const { idsKey, levelsKey, pathKey } = useMemo(() => {
    const list = listTimelineGroups(rows);

    return {
      idsKey: list.groupIds.join(ID_SEPARATOR),
      levelsKey: list.groupLevels.join(ID_SEPARATOR),
      pathKey: list.firstPath.join(ID_SEPARATOR),
    };
  }, [rows]);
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
  const { dispatch, state } = shared.provided
    ? shared
    : { dispatch: dispatchOwn, state: own };
  const collapsed = useMemo(
    () => getCollapsedIds(groupIds, state.expanded),
    [groupIds, state.expanded],
  );
  const fieldsKey = grouping.map((level) => level.field).join("|");
  const renderLabel = useMemo(
    () =>
      createRowLabelRenderer(rows.groups, getLevelIcons(fieldsKey), (id) => {
        dispatch({ id, type: "toggle" });
      }),
    [dispatch, fieldsKey, rows.groups],
  );

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    dispatch({ firstPath, groupIds, groupLevels, type: "reset" });
  }, [dispatch, firstPath, groupIds, groupLevels]);

  // 🎁 Result
  return {
    collapsedGroups: collapsed,
    onCollapsedGroupsChange: (ids) => {
      for (const id of getToggledIds(collapsed, ids)) {
        dispatch({ id, type: "toggle" });
      }
    },
    renderResourceLabel: renderLabel,
  };
}

// 🔏 Private Functions

/**
 * A renderer of the rows' names, each led by its icon, tinted with its group's color, and a group's a caret toggle.
 */
function createRowLabelRenderer(
  groups: ReadonlyMap<string, TimelineGroup>,
  levelIcons: readonly (string | undefined)[],
  onToggle: (id: string) => void,
): (properties: {
  collapsed: boolean;
  isGroup: boolean;
  resource: GanttResource;
}) => ReactNode {
  return ({ collapsed, isGroup, resource }) => {
    const group = groups.get(resource.id);

    return createElement(EventGroupTimeline, {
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
}

/**
 * The group rows that are closed: every one not open.
 */
function getCollapsedIds(
  groupIds: readonly string[],
  expanded: ReadonlySet<string>,
): string[] {
  const closed: string[] = [];

  // A loop rather than a filtering callback keeps the call stacks shallow.
  for (const id of groupIds) {
    if (!expanded.has(id)) {
      closed.push(id);
    }
  }

  return closed;
}

/**
 * The ids in one list and not the other, which a toggle of the rows changed.
 */
function getToggledIds(
  before: readonly string[],
  after: readonly string[],
): string[] {
  const kept = new Set(before);
  const next = new Set(after);

  return [
    ...before.filter((id) => !next.has(id)),
    ...after.filter((id) => !kept.has(id)),
  ];
}

/**
 * The group rows of a timeline, their levels, and the first path down them: the first group at each level.
 */
function listTimelineGroups(rows: TimelineRows): TimelineGroupList {
  const groupIds: string[] = [];
  const groupLevels: number[] = [];

  for (const [id, group] of rows.groups) {
    groupIds.push(id);
    groupLevels.push(group.level);
  }

  const firstPath: string[] = [];

  for (
    let row: GanttResource | undefined = rows.resources[0];
    row !== undefined && rows.groups.has(row.id);
    row = row.children?.[0]
  ) {
    firstPath.push(row.id);
  }

  return { firstPath, groupIds, groupLevels };
}
