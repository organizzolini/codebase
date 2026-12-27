import type { toShownQuery } from "../../dictionary-page.utilities";
import type { ApiError, QueryState } from "@codebase/presentation";
import type { DictionaryCatalog } from "../../dictionary-page.types";

// 🏷️ Types

/** DOCT:use-results-shape */
export interface UseResultsShapeResult {
  toResultsShape: (
    options: DictionaryCatalog,
    options1: ReturnType<typeof toShownQuery>,
  ) => {
    depth: number;
    headers: { name: string; slug: string }[];
  };
  toUnknownError: (
    catalog: DictionaryCatalog,
    value: QueryState,
  ) => ApiError | undefined;
}
