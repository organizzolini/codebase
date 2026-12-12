import type { LibrarySortField } from "../../../../../../../../graphql/generated/operations";
import type { LibrarySortEntry } from "../../../../../../library-page.types";
import type { LibrarySortDescription } from "../../library-sort.types";

// 🏷️ Types

/**
 * Words, flips, orders and toggles the library's sorts.
 */
export interface UseLibrarySortResult {
  /**
   * The icon and wording of a sort's attribute.
   */
  describeSort: (sort: LibrarySortField) => LibrarySortDescription;
  /** Reverses one attribute's sort direction, leaving the order alone. */
  flipSort: (
    sorts: readonly LibrarySortEntry[],
    field: LibrarySortField,
  ) => LibrarySortEntry[];
  /**
   * The sorts in the order the fields are given.
   */
  reorderSorts: (
    sorts: readonly LibrarySortEntry[],
    order: readonly string[],
  ) => LibrarySortEntry[];
  /** Adds an attribute as the last sort, or removes it. */
  toggleSort: (
    sorts: readonly LibrarySortEntry[],
    field: LibrarySortField,
  ) => LibrarySortEntry[];
  // TODO: Declare what the hook returns.
}
