import type { SortDirection } from "../../../../../../../../graphql/generated/operations";
import type { LucideIcon } from "lucide-react";

// 🏷️ Types

/** A facet's direction: its arrow, label and where Reverse turns. */
export interface QueryFacetDirection {
  /**
   * The facet button's accessible name.
   */
  ariaLabel: string;
  /**
   * The arrow icon at the button's right edge.
   */
  Arrow: LucideIcon;
  /**
   * The direction in words.
   */
  name: string;
  /**
   * The direction Reverse turns to.
   */
  reverseTo: SortDirection;
}

/** The facet's direction, or none for a facet that has none. */
export type UseQueryFacetResult = QueryFacetDirection | undefined;
