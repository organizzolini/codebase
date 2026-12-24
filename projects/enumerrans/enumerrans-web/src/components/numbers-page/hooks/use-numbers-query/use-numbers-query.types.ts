import type { ApiError } from "../../numbers-page.constants";
import type { Columns, NumberRow } from "../../numbers-page.types";
import type {
  QueryCatalogOption,
  QueryNavigationOptions,
  QueryState,
  UseOpenPathsResult,
  UseResultsResult,
} from "@codebase/presentation";

// 🏷️ Types

/** The query shown, what its results remember, and what changes it. */
export interface UseNumbersQueryResult
  extends Omit<UseOpenPathsResult, "changeQuery">, UseResultsResult<NumberRow> {
  /** The shown selection's fields and tags. */
  columns: Columns;
  /** How many levels headings nest by. */
  depth: number;
  handleChange: (next: QueryState, options?: QueryNavigationOptions) => void;
  /** The table's columns after the carets'. */
  headers: readonly QueryCatalogOption[];
  /** The query drawn and read, its defaults filled in. */
  shown: QueryState;
  /** A slug the link names that the catalog lacks, so nothing is read. */
  unknownError: ApiError | undefined;
}
