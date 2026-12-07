import type {
  LibraryAuthorRow,
  LibrarySection,
} from "../../../components/library/library-grid/library-grid.types";
import type { LibraryGroupField } from "../../../graphql/generated/operations";

// 🏷️ Types

/**
 * Divides the library's authors into headed sections.
 */
export interface UseLibraryGridResult {
  /** The authors in runs sharing a heading, one section each. */
  sectionsOf: (
    authors: readonly LibraryAuthorRow[],
    groups: readonly LibraryGroupField[],
  ) => LibrarySection[];
  // TODO: Declare what the hook returns.
}
