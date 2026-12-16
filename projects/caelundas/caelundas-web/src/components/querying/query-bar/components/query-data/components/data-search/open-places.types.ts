// 🏷️ Types

/**
 * What one id of the open groups says.
 */
export interface OpenEntry {
  /**
   * The group's own id, as the API gives it.
   */
  groupId: string;
  /**
   * Whether the group is closed in the place, whatever is open elsewhere.
   */
  isClosed: boolean;
  /**
   * Whether it speaks for every group of the place, or of one level there.
   */
  isEveryGroup: boolean;
  /**
   * The place it holds for; empty for everywhere.
   */
  place: string;
}

/**
 * The kinds of place whose groups open on their own.
 */
export type PlaceKind = "all-day" | "block" | "day" | "month" | "week";
