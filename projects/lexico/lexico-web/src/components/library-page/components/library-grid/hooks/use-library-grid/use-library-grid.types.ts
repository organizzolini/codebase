import type { LibraryGroupField } from "../../../../../../graphql/generated/operations";
import type {
  LibraryAuthorRow,
  LibrarySection,
} from "../../../../library-page.types";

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
