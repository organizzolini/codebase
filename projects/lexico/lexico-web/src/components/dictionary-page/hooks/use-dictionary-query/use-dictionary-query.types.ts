import type { DictionaryCatalog } from "../../dictionary-page.types";
import type {
  ApiError,
  QueryCatalogOption,
  QueryNavigationOptions,
  QueryState,
  UseOpenPathsResult,
  UseResultsResult,
} from "@codebase/presentation";

// 🏷️ Types

/** The link's query, and the catalog that reads it. */
export interface UseDictionaryQueryOptions {
  catalog: DictionaryCatalog;
  onChange: (next: QueryState, options?: QueryNavigationOptions) => void;
  value: QueryState;
}

/** The query shown, what its results remember, and what changes it. */
export interface UseDictionaryQueryResult
  extends Omit<UseOpenPathsResult, "changeQuery">, UseResultsResult {
  /** The selected parts, in the selection's order. */
  columns: readonly string[];
  /** The levels of headings, a root's counted apart. */
  depth: number;
  handleChange: (next: QueryState, options?: QueryNavigationOptions) => void;
  /** The table's columns after the carets'. */
  headers: readonly QueryCatalogOption[];
  /** The query drawn and read, its defaults filled in. */
  shown: QueryState;
  /** A slug the link names that the catalog lacks, so nothing is read. */
  unknownError: ApiError | undefined;
}
