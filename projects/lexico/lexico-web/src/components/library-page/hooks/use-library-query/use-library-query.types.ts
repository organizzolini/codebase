import type { UseDictionaryQueryResult } from "../../../dictionary-page/hooks/use-dictionary-query/use-dictionary-query.types";
import type { LibraryCatalog } from "../../library-page.types";
import type {
  QueryNavigationOptions,
  QueryState,
} from "@codebase/presentation";

// 🏷️ Types

/** The link's query, and the catalog that reads it. */
export interface UseLibraryQueryOptions {
  catalog: LibraryCatalog;
  onChange: (next: QueryState, options?: QueryNavigationOptions) => void;
  value: QueryState;
}

/** The query shown, what its results remember, and what changes it. */
export interface UseLibraryQueryResult extends Omit<
  UseDictionaryQueryResult,
  "columns"
> {
  /** What is searched for, which headings mark. */
  searches: readonly string[];
}
