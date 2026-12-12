// 🏷️ Types

/**
 * A group or an event row, and its pill's width.
 */
export interface SkeletonTableRow {
  depth: number;
  kind: "event" | "group";
  width: string;
}
