import type { ApiError } from "../../../lexeme-card/lexeme-card.constants";
import type { LexemeResult } from "../../../lexeme-card/lexeme-card.types";
import type {
  QueryCatalog,
  QueryCatalogOption,
  QueryNavigationOptions,
  QueryResultsAhead,
  QueryState,
  UseOpenPathsResult,
  UseResultsResult,
} from "@codebase/presentation";

// 🏷️ Types

/** The link's query, what reads it, and what was read ahead of it. */
export interface UseDictionaryQueryOptions {
  ahead?: QueryResultsAhead<LexemeResult> | undefined;
  catalog: QueryCatalog;
  onChange: (next: QueryState, options?: QueryNavigationOptions) => void;
  value: QueryState;
}

/** The query shown, what its results remember, and what changes it. */
export interface UseDictionaryQueryResult
  extends
    Omit<UseOpenPathsResult, "changeQuery">,
    UseResultsResult<LexemeResult> {
  /** The selected parts, in the selection's order. */
  columns: readonly string[];
  handleChange: (next: QueryState, options?: QueryNavigationOptions) => void;
  /** The table's columns after the carets'. */
  headers: readonly QueryCatalogOption[];
  /** The query drawn and read, its defaults filled in. */
  shown: QueryState;
  /** A slug the link names that the catalog lacks, so nothing is read. */
  unknownError: ApiError | undefined;
}
