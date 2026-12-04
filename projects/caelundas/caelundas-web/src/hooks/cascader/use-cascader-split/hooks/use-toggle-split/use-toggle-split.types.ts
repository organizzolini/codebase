// 🏷️ Types

/**
 * Holds countPicked, isSplitFull, toggleSplit.
 */
export interface UseToggleSplitResult {
  /**
   * How many of a branch's leaves are picked.
   */
  countPicked: (leaves: readonly string[], value: readonly string[]) => number;
  /**
   * Whether every leaf beneath a branch is picked; a branch.
   */
  isSplitFull: (leaves: readonly string[], value: readonly string[]) => boolean;
  /**
   * The picks after a split button: all leaves picked.
   */
  toggleSplit: (
    leaves: readonly string[],
    value: readonly string[],
  ) => string[];
  // TODO: Declare what the hook returns.
}
