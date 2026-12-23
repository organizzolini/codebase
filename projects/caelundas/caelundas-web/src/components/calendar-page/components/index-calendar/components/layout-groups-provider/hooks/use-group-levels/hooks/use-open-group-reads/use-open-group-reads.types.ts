import type { GroupBatchRead } from "../../../../../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * How far one parent's groups, or events, were asked.
 */
export interface AskedParent {
  isEvents: boolean;
  /** The last page asked, which the tree may hold. */
  page: number;
}

/**
 * One page read of one parent.
 */
export interface PageRead {
  isEvents: boolean;
  /** Whether to send it: the parent is open. */
  isOpen: boolean;
  page: number;
  parent: string;
}

/**
 * Pages read beyond the tree, failures, and how to ask more.
 */
export interface UseOpenGroupReadsResult {
  /** The first error, none while sending again. */
  error: Error | null;
  /** The parents whose read failed, not being resent. */
  failed: ReadonlySet<string>;
  /** Every page answered, a parent's pages in order. */
  reads: readonly GroupBatchRead[];
  /** Sends open failures again and forgets the rest. */
  retry: () => void;
  /** Asks for one more page; one that failed is sent again. */
  want: (parent: string, asked: AskedParent) => void;
}
