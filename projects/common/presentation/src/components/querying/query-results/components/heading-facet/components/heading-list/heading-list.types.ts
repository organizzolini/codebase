import type { QueryHeading } from "../../../../query-results.types";

// 🏷️ Types

/** One heading of a facet, and how it opens. */
export interface HeadingEntry {
  heading: QueryHeading;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** The slugs of the headings down to this one. */
  path: readonly string[];
}

/** What an open heading hands to the facet it holds. */
export interface OpenedFacet {
  path: readonly string[];
  title: string;
}
