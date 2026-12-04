import type { LibraryAuthorRow } from "../../../components/library/library-grid/library-grid.types";
import type { LibraryGroupField } from "../../../graphql/generated/operations";

// 🏷️ Types

/**
 * Words, orders and toggles the library's group attributes.
 */
export interface UseLibraryGroupResult {
  /**
   * The wording of a group attribute, falling back to the field.
   */
  describeGroup: (field: LibraryGroupField) => string;
  /** The heading an author falls under: one value per group. */
  groupHeading: (
    row: Readonly<LibraryAuthorRow>,
    groups: readonly LibraryGroupField[],
  ) => null | string;
  /**
   * The levels in the order the attributes are given.
   */
  reorderGroups: (
    groups: readonly LibraryGroupField[],
    order: readonly string[],
  ) => LibraryGroupField[];
  /** Adds an attribute as the innermost group, or removes it. */
  toggleGroup: (
    groups: readonly LibraryGroupField[],
    field: LibraryGroupField,
  ) => LibraryGroupField[];
  // TODO: Declare what the hook returns.
}
