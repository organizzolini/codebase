import type { EventFacetValue } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * Reads, picks and nests the rows of the group menu.
 */
export interface UseStripItemsResult {
  /**
   * Whether a row is a pick: a tag or derived period.
   */
  isPickedRow: (node: Readonly<CascaderNode>) => boolean;
  /**
   * Nests Element, Modality and Polarity inside Zodiac.
   */
  nestZodiacNodes: (nodes: readonly CascaderNode[]) => CascaderNode[];
  /**
   * The list's values for ticked ids.
   */
  toRowValues: (
    ids: readonly string[],
    fields: readonly Readonly<{ values: readonly EventFacetValue[] }>[],
  ) => string[];
  /**
   * The tag ids a click leaves ticked.
   */
  toTaggedIds: (
    next: readonly string[],
    previous: readonly string[],
  ) => string[];
  /**
   * The tag id a row's value holds.
   */
  toTagId: (value: string) => string;
  // TODO: Declare what the hook returns.
}
