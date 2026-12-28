// 🏷️ Types

/** Where a linked worktree sits, as this check needs to judge it. */
export interface LinkedWorktree {
  /** The main checkout the worktree was added from. */
  readonly mainCheckoutRoot: string;
  /** The worktree's own root, which this check runs in. */
  readonly root: string;
}
