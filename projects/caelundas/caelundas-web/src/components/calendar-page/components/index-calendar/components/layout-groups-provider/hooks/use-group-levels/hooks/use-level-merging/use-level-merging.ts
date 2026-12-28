import { parentOfGroupId } from "../../../../../calendar-providers/hooks/use-open-query/open-groups.utilities";
import { toGroupId } from "../../../../../calendar-providers/hooks/use-open-query/open-places.utilities";
import { mergePages } from "../use-group-level-store/calendar-group-store.utilities";

import type { GroupBatchRead } from "../../../../../../../../../calendar-frame/events-api.types";
import type { GroupLevelsStore } from "../use-group-level-store/calendar-group-tree.types";
import type { UseLevelMergingResult } from "./use-level-merging.types";

// 🧩 Hook

/**
 * Joins the levels read, and drops the open ids a complete level lacks.
 */
export function useLevelMerging(): UseLevelMergingResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { mergeLevels, pruneOpenIds };
}

// 🔏 Private Functions

/**
 * The store with the levels of every read made since added.
 */
function mergeLevels(
  store: GroupLevelsStore,
  reads: readonly Pick<GroupBatchRead, "levels">[],
): GroupLevelsStore {
  let next = store;

  for (const { levels } of reads) {
    next = mergePages(next, levels);
  }

  return next;
}

/**
 * The open ids once a parent's page has loaded: those under it that its loaded children lack are dropped, in every place.
 */
function pruneOpenChildren(
  ids: readonly string[],
  parentId: string,
  childIds: readonly string[],
): string[] {
  const children = new Set(childIds);
  const kept: string[] = [];

  // A loop rather than a callback keeps the call stacks shallow.
  for (const id of ids) {
    const groupId = toGroupId(id);

    if (parentOfGroupId(groupId) !== parentId || children.has(groupId)) {
      kept.push(id);
    }
  }

  return kept;
}

/** The open ids a complete level still holds; a level with unread pages keeps its ids, which may sit on those. */
function pruneOpenIds(
  open: ReadonlySet<string>,
  levels: GroupLevelsStore["levels"],
): string[] {
  let kept = [...open];

  for (const [parent, level] of levels) {
    if (level.page.total === level.nodes.length) {
      kept = pruneOpenChildren(
        kept,
        parent,
        level.nodes.map((node) => node.id),
      );
    }
  }

  return kept;
}
