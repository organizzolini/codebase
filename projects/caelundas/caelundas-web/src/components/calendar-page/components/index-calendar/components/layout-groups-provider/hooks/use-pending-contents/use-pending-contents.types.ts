import type {
  LoadedGroup,
  PendingContents,
} from "../../../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * What pendingContents gives.
 */
export interface UsePendingContentsResult {
  /**
   * What an open group waits for, or null when it has what it needs.
   */
  getPendingContents: (
    group: Pick<LoadedGroup, "children" | "events" | "hasChildren" | "id">,
    view: Readonly<{
      count: number;
      failed: ReadonlySet<string>;
      isOpen: boolean;
    }>,
  ) => null | PendingContents;
}
