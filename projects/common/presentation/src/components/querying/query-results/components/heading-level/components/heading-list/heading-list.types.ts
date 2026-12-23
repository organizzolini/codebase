import type { QueryHeading } from "../../../../query-results.types";

// 🏷️ Types

/** One heading of a level, and how it opens. */
export interface HeadingEntry {
  heading: QueryHeading;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** The slugs of the headings down to this one. */
  path: readonly string[];
}

/** What an open heading hands to the level it holds. */
export interface OpenedLevel {
  isBusy: boolean;
  path: readonly string[];
  title: string;
}
