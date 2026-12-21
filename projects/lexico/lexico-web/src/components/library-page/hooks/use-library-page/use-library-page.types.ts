import type { LibraryGroupField } from "../../../../graphql/generated/operations";
import type {
  LibraryFilterParameters,
  LibrarySortEntry,
} from "../../library-page.types";

// 🏷️ Types

/**
 * Turns what the library page's controls ask for into changes of its URL.
 */
export interface UseLibraryPageResult {
  /** Replaces the filters, keeping group, limit, search, and sort. */
  handleFilters: (next: LibraryFilterParameters) => void;
  /** Sets the grouping and starts over from the first page. */
  handleGroups: (nextGroups: LibraryGroupField[]) => void;
  /** Sets the page size and starts over from the first page. */
  handleLimit: (nextLimit: number) => void;
  /** Goes to a page; the first page leaves the URL bare. */
  handlePage: (nextPage: number) => void;
  /** Sets the search and starts over from the first page. */
  handleSearch: (nextSearch: string) => void;
  /** Sets the sort and starts over from the first page. */
  handleSorts: (nextSorts: LibrarySortEntry[]) => void;
}
