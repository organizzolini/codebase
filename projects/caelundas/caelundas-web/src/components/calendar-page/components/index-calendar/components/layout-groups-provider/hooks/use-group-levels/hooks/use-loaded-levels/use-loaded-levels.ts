import { toGroupId } from "../../../../../calendar-providers/hooks/use-open-query/open-places.utilities";

import type {
  GroupNodeRead,
  LoadedGroup,
  PageData,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type {
  GroupLevelsStore,
  LoadedEvents,
  LoadedLevel,
} from "../use-group-level-store/calendar-group-tree.types";
import type { UseLoadedLevelsResult } from "./use-loaded-levels.types";

// 🧩 Hook

/**
 * Draws the levels read as a tree of groups, and where each sits among its pages.
 */
export function useLoadedLevels(): UseLoadedLevelsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toLoadedGroups, toPages };
}

// 🔏 Private Functions

/** The events read for one place alone, by group and then by place. */
function indexPlacedEvents(
  store: GroupLevelsStore,
): Map<string, Map<string, LoadedEvents>> {
  const placed = new Map<string, Map<string, LoadedEvents>>();

  for (const [id, read] of store.events) {
    const groupId = toGroupId(id);

    if (groupId !== id) {
      const places = placed.get(groupId) ?? new Map<string, LoadedEvents>();

      placed.set(
        groupId,
        places.set(id.slice(0, id.length - groupId.length), read),
      );
    }
  }

  return placed;
}

/** One group with what the store holds beneath it. */
function toLoadedGroup(
  store: GroupLevelsStore,
  node: GroupNodeRead,
  placed: ReadonlyMap<string, ReadonlyMap<string, LoadedEvents>>,
): LoadedGroup {
  const events: LoadedEvents | undefined = store.events.get(node.id);
  const placeEvents = placed.get(node.id);

  return {
    children: node.hasChildren ? toLoadedGroups(store, node.id, placed) : [],
    count: node.count,
    events: events ?? null,
    hasChildren: node.hasChildren,
    id: node.id,
    key: node.key,
    label: node.label,
    level: node.level,
    ...(node.columnCounts === undefined
      ? {}
      : { columnCounts: node.columnCounts }),
    ...(node.periodCounts === undefined
      ? {}
      : { periodCounts: node.periodCounts }),
    ...(placeEvents === undefined ? {} : { placeEvents }),
    ...(node.spanCounts === undefined ? {} : { spanCounts: node.spanCounts }),
    ...(node.values === undefined ? {} : { values: node.values }),
  };
}

/** Groups of a level with their loaded subgroups; children are null until loaded. */
function toLoadedGroups(
  store: GroupLevelsStore,
  parent: string,
  placed: ReadonlyMap<
    string,
    ReadonlyMap<string, LoadedEvents>
  > = indexPlacedEvents(store),
): LoadedGroup[] | null {
  const level: LoadedLevel | undefined = store.levels.get(parent);

  return level === undefined
    ? null
    : level.nodes.map((node) => toLoadedGroup(store, node, placed));
}

/** Where each loaded level sits among its pages, by its parent's id. */
function toPages(store: GroupLevelsStore): Map<string, PageData> {
  const pages = new Map<string, PageData>();

  for (const [parent, level] of store.levels) {
    pages.set(parent, level.page);
  }

  return pages;
}
