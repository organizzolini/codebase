import type { QueryResultsLayout } from "../../../../query-results.types";
import type { RefObject as ReferenceObject } from "react";

// 🏷️ Types

/** What the height of a facet is measured by. */
export interface UseKeptHeightParameters {
  layout: QueryResultsLayout;
  /** Turns the facet to a page. */
  onTurn: (pagination: { page: number; size: number }) => void;
  /** The page shown. */
  page: number;
  /** The path key of the heading whose facet it is. */
  pathKey: string;
}

/** A facet's end, and the height held for its next page. */
export interface UseKeptHeightResult {
  /** For what ends the facet: its footer's `div`, or row. */
  end: ReferenceObject<(HTMLDivElement & HTMLTableRowElement) | null>;
  /** The height the page shown should keep while read; 0 for none. */
  height: number;
  /** Turns the page, having measured the one shown. */
  turn: (pagination: { page: number; size: number }) => void;
}
