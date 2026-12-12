import type { FacetValueFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * The leaves that read the rows of a menu.
 */
export interface UseGroupStripItemsResult {
  /**
   * Whether a row can be ticked.
   */
  isOfferedRow: (node: Readonly<CascaderNode>) => boolean;
  /**
   * Whether a row is a pick.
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
    fields: readonly Readonly<{
      values: readonly FacetValueFieldsFragment[];
    }>[],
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
}
