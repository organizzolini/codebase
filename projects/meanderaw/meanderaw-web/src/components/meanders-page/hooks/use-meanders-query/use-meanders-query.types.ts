import type { MeandersCatalog } from "../../meanders-page.types";
import type {
  ApiError,
  QueryCatalogOption,
  QueryNavigationOptions,
  QueryState,
  UseOpenPathsResult,
  UseResultsResult,
} from "@codebase/presentation";

// 🏷️ Types

/** The query shown, what its results remember, and what changes it. */
export interface UseMeandersQueryResult
  extends Omit<UseOpenPathsResult, "changeQuery">, UseResultsResult {
  /** The catalog with what depends on the query shown, such as its views. */
  catalog: MeandersCatalog;
  /** How many levels headings nest by. */
  depth: number;
  handleChange: (next: QueryState, options?: QueryNavigationOptions) => void;
  /** The table's columns after the carets'. */
  headers: readonly QueryCatalogOption[];
  /** How often each drawing repeats its unit. */
  repeats: number;
  /** The fields shown, in order. */
  selected: readonly string[];
  /** The query drawn and read, its defaults filled in. */
  shown: QueryState;
  /** A slug the link names that the catalog lacks, so nothing is read. */
  unknownError: ApiError | undefined;
}
