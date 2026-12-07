import type { TagPath } from "../../../tags/tags.types";

// 🏷️ Types

/** A tag path that runs through a branch of its root. */
export type BranchedPath = TagPath & { branchId: string };

/**
 * For each tag root's id, the branch of each tag beneath it: the root's child it sits under by its shortest path.
 */
export type TagBranches = ReadonlyMap<string, ReadonlyMap<string, string>>;
