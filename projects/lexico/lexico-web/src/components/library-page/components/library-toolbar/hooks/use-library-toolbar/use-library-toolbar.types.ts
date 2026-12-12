import type { LibraryFilterParameters } from "../../../../library-page.types";
import type {
  LibraryFacetsResult,
  LibraryOption,
} from "../../library-toolbar.types";
import type {
  CascaderNode,
  FilterField,
  FilterQuery,
} from "@codebase/presentation";

// 🏷️ Types

/**
 * Builds the library toolbar's filter fields, items and queries.
 */
export interface UseLibraryToolbarResult {
  /** The fields the Filter menu offers; fields in use are disabled. */
  createLibraryFilterFields: (
    facets: LibraryFacetsResult,
    used: ReadonlySet<string>,
  ) => FilterField[];
  /**
   * Whether two sets of filters ask the library the same thing.
   */
  isSameFilters: (
    left: Readonly<LibraryFilterParameters>,
    right: Readonly<LibraryFilterParameters>,
  ) => boolean;
  /**
   * The options as the cascader's nodes.
   */
  toCascaderItems: (options: readonly LibraryOption[]) => CascaderNode[];
  /** Reads the URL's filters from a filter tree, skipping incomplete chips. */
  toFilterParameters: (query: FilterQuery) => LibraryFilterParameters;
  /** Builds the filter tree the URL's filters describe, one rule each. */
  toFilterQuery: (filters: Readonly<LibraryFilterParameters>) => FilterQuery;
  // TODO: Declare what the hook returns.
}
