// 🏷️ Types

/**
 * Which places a layout draws its read groups in.
 */
export type DrawnPlaces = "all-day" | "month" | "week" | "year";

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
export type PlaceKind =
  | "all-day"
  | "block"
  | "day"
  | "half"
  | "month"
  | "quarter"
  | "week"
  | "year";

/**
 * The link's open groups and their handler.
 */
export interface UseOpenQueryResult {
  /** Writes the open groups to the link in place, keeping only those whose parent is open too. */
  onChange: (open: readonly string[]) => void;
  /** The ids of the groups the link holds open. */
  value: readonly string[];
}
