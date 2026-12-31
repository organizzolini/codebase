import type { LibraryText } from "../../library-page.types";
import type {
  QueryFacetAnswer,
  QueryRowsAnswer,
  QueryState,
} from "@codebase/presentation";

// 🏷️ Types

/** The library's page reads. */
export interface UseLibraryReadsResult {
  /** Reads one page of headings, with the metrics selected. */
  readFacet: (
    query: QueryState,
    path: readonly string[],
    read?: Readonly<{ signal?: AbortSignal }>,
  ) => Promise<QueryFacetAnswer>;
  /** Reads one page of texts. */
  readRows: (
    query: QueryState,
    path: readonly string[],
    read?: Readonly<{ signal?: AbortSignal }>,
  ) => Promise<QueryRowsAnswer<LibraryText>>;
}
