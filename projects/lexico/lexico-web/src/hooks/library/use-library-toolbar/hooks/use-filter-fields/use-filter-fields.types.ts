import type { LibraryFacetsResult } from "../../../../../components/library/library-toolbar/library-toolbar.types";
import type { FilterField } from "@codebase/presentation";

// 🏷️ Types

/**
 * Builds the fields the library's Filter menu offers.
 */
export interface UseFilterFieldsResult {
  /** The fields the Filter menu offers; fields in use are disabled. */
  createLibraryFilterFields: (
    facets: LibraryFacetsResult,
    used: ReadonlySet<string>,
  ) => FilterField[];
  // TODO: Declare what the hook returns.
}
