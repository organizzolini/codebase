// 🌎 Public Functions

/**
 * The ids whose parent is open too, the top level always open: a child of a closed group is dropped with its own children.
 */
export function keepOpenGroups(ids: readonly string[]): string[] {
  const open = new Set(ids);

  return ids.filter((id) => {
    let parent = parentOfGroupId(id);

    // A loop rather than a recursion keeps the call stacks shallow.
    while (parent !== "" && open.has(parent)) {
      parent = parentOfGroupId(parent);
    }

    return parent === "";
  });
}

// Assumes no key holds "/<n>:": derived period keys never do, and tag ids were not checked for it.
/**
 * The id of a group's parent, without its last level; the empty id at the top level.
 */
export function parentOfGroupId(id: string): string {
  const match = /^(.*)\/\d+:/u.exec(id);

  return match?.[1] ?? "";
}

/**
 * The open ids once a parent's page has loaded: those under it that its loaded children lack are dropped.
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
    if (parentOfGroupId(id) !== parentId || children.has(id)) {
      kept.push(id);
    }
  }

  return kept;
}

// 🔏 Private Functions
