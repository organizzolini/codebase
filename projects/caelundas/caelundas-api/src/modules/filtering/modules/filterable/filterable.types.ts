// 🏷️ Types

/**
 * For each tag root's id, the branch of each tag beneath it: the root's child it sits under by its shortest path.
 */
export type TagBranches = ReadonlyMap<string, ReadonlyMap<string, string>>;
