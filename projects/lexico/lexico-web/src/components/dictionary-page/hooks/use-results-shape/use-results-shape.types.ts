import type { DictionaryCatalog } from "../../dictionary-page.types";
import type { ApiError, QueryState } from "@codebase/presentation";

// 🏷️ Types

/** The results' shape. */
export interface UseResultsShapeResult {
  /** Makes the results shape. */
  toResultsShape: (
    options: DictionaryCatalog,
    options1: QueryState & { selecting: NonNullable<QueryState["selecting"]> },
  ) => {
    depth: number;
    headers: { name: string; slug: string }[];
  };
  /** Makes the shown query. */
  toShownQuery: (
    options: DictionaryCatalog,
    value: QueryState,
  ) => QueryState & { selecting: NonNullable<QueryState["selecting"]> };
  /** Makes the unknown error. */
  toUnknownError: (
    catalog: DictionaryCatalog,
    value: QueryState,
  ) => ApiError | undefined;
}
