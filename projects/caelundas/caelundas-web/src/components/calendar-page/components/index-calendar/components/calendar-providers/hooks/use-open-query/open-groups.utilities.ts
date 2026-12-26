import { isOpenAt, readOpenEntry, toGroupId } from "./open-places.utilities";
import { MAXIMUM_OPEN_GROUPS } from "./use-open-query.constants";

// 🌎 Public Functions

/**
 * At most the most ids the link keeps, shallowest first then in order, so a parent outlasts its children.
 */
export function capOpenGroups(ids: readonly string[]): string[] {
  if (ids.length <= MAXIMUM_OPEN_GROUPS) {
    return [...ids];
  }

  const kept = new Set(
    ids
      .map((id, position) => ({
        depth: id.match(/\/\d+:/gu)?.length ?? 0,
        position,
      }))
      .toSorted((a, b) => a.depth - b.depth || a.position - b.position)
      .slice(0, MAXIMUM_OPEN_GROUPS)
      .map(({ position }) => position),
  );

  return ids.filter((_id, position) => kept.has(position));
}

/**
 * The ids whose parent is open in the same place, the top level always; what a place closes stays.
 */
export function keepOpenGroups(ids: readonly string[]): string[] {
  const open = new Set(ids);

  return capOpenGroups(
    ids.filter((id) => {
      const { groupId, isClosed, isEveryGroup, place } = readOpenEntry(id);
      let parent = isClosed || isEveryGroup ? "" : parentOfGroupId(groupId);

      // A loop rather than a recursion keeps the call stacks shallow.
      while (parent !== "" && isOpenAt(open, place, parent)) {
        parent = parentOfGroupId(parent);
      }

      return parent === "";
    }),
  );
}

// Assumes no key holds "/<n>:": derived period keys never do, and attribute ids were not checked for it.
/**
 * The id of a group's parent, without its last level; the empty id at the top level.
 */
export function parentOfGroupId(id: string): string {
  const match = /^(.*)\/\d+:/u.exec(id);

  return match?.[1] ?? "";
}

/**
 * The open ids once a parent's page has loaded: those under it that its loaded children lack are dropped, in every place.
 */
export function pruneOpenChildren(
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

// 🔏 Private Functions
