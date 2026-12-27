import type { DictionaryCatalog } from "../../dictionary-page.types";
import type {
  ApiError,
  QueryState,
  UseQueryCatalogResult,
  UseQuerySlicesResult,
} from "@codebase/presentation";

// 🏷️ Types

/** The results' shape. */
export interface UseResultsShapeResult {
  /** Makes the results shape. */
  toResultsShape: (
    options: DictionaryCatalog,
    shown: QueryState & { selecting: NonNullable<QueryState["selecting"]> },
    nameOf: UseQueryCatalogResult["nameOf"],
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
    findUnknownSlug: UseQuerySlicesResult["findUnknownSlug"],
  ) => ApiError | undefined;
}
