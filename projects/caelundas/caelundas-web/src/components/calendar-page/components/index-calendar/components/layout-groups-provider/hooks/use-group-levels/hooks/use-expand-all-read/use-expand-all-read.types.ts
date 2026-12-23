import type { GroupTree } from "../use-group-level-store/calendar-group-tree.types";

// 🏷️ Types

/**
 * What one Expand all reads.
 */
export interface ExpandAllRead {
  depth: number;
  /** Aborted once nothing shows it. */
  signal: AbortSignal;
  tree: GroupTree;
}

/**
 * Expand all, what failed of it, and how to send it again.
 */
export interface UseExpandAllReadResult {
  /** Why the last read failed, none once stopped or left. */
  error: Error | null;
  /** Reads every level beneath the top; resolves to opened ids. */
  expandAll: (depth: number, signal: AbortSignal) => Promise<string[]>;
  /** Sends a failed read again, which opens nothing. */
  retry: () => void;
}
