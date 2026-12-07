import type { BranchBuilder } from "../../../components/gallery/gallery-cascader/gallery-cascader.types";

// 🏷️ Types

/**
 * Nests leaves into branches along their trails.
 */
export interface UseBranchNestingResult {
  /**
   * Words a category as a person reads it: its first letter raised.
   */
  humanizeCategory: (category: string) => string;
  /**
   * Nests leaves into branches along their trails, leaves before branches.
   */
  nestBranches: <Node>(
    entries: readonly Readonly<{ leaf: Node; trail: readonly string[] }>[],
    build: BranchBuilder<Node>,
  ) => Node[];
  // TODO: Declare what the hook returns.
}
