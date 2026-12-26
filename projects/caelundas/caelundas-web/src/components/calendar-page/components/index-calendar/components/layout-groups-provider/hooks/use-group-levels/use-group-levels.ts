import { useCallback, useMemo } from "react";

import { toGroupId } from "../../../calendar-providers/hooks/use-open-query/open-places.utilities";

import { useExpandAllRead } from "./hooks/use-expand-all-read/use-expand-all-read";
import { TOP_LEVEL } from "./hooks/use-group-level-store/calendar-group-tree.constants";
import { useGroupLevelStore } from "./hooks/use-group-level-store/use-group-level-store";
import { useOpenGroupReads } from "./hooks/use-open-group-reads/use-open-group-reads";

import type {
  GroupNodeRead,
  LoadedGroup,
  PageData,
} from "../../../../../../../calendar-frame/events-api.types";
import type {
  GroupLevelsStore,
  GroupTree,
  LoadedEvents,
  LoadedLevel,
} from "./hooks/use-group-level-store/calendar-group-tree.types";
import type { UseGroupLevelsResult } from "./use-group-levels.types";

// 🧩 Hook

/**
 * Draws the load's tree with the queries of its open groups; ids no level holds go to `onOpenChange`.
 */
export function useGroupLevels(
  tree: GroupTree | null,
  open: ReadonlySet<string>,
  onOpenChange?: (open: string[]) => void,
): UseGroupLevelsResult {
  // 🪝 Hooks
  const reads = useOpenGroupReads(tree, open);
  const expansion = useExpandAllRead(tree, reads.want);
  const { store } = useGroupLevelStore(tree, reads.reads, {
    onOpenChange,
    open,
  });

  // 🏗 Setup
  const { groups, pages } = useMemo(
    () => ({ groups: toLoadedGroups(store, TOP_LEVEL), pages: toPages(store) }),
    [store],
  );

  // 💪 Handlers
  const { want } = reads;
  const loadMore = useCallback(
    (parent: string): void => {
      const level = store.levels.get(parent);

      if (level !== undefined && level.page.page < level.page.count) {
        want(parent, { isEvents: false, page: level.page.page + 1 });
      }
    },
    [store, want],
  );

  const loadMoreEvents = useCallback(
    (parent: string): void => {
      const kept = store.events.get(parent);

      // A group whose first page failed has none kept, so its first is read again.
      if (kept === undefined || kept.page.page < kept.page.count) {
        want(parent, { isEvents: true, page: (kept?.page.page ?? 0) + 1 });
      }
    },
    [store, want],
  );

  const retry = useCallback((): void => {
    reads.retry();
    expansion.retry();
  }, [expansion, reads]);

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    error: reads.error ?? expansion.error,
    expandAll: expansion.expandAll,
    failed: reads.failed,
    groups: tree === null ? null : groups,
    loadMore,
    loadMoreEvents,
    pages,
    retry,
  };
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
