import type { MeandersCatalog } from "../../meanders-page.types";
import type {
  ApiError,
  QueryCatalogOption,
  QueryState,
  UseQueryCatalogResult,
  UseQuerySlicesResult,
} from "@codebase/presentation";

// 🏷️ Types

/** The results' shape. */
export interface UseResultsShapeResult {
  /** Makes the results shape. */
  toResultsShape: (
    options: MeandersCatalog,
    shown: {
      grouping: NonNullable<QueryState["grouping"]>;
      selecting: NonNullable<QueryState["selecting"]>;
    },
    nameOf: UseQueryCatalogResult["nameOf"],
  ) => { depth: number; headers: QueryCatalogOption[] };
  /** Makes the unknown error. */
  toUnknownError: (
    catalog: MeandersCatalog,
    value: QueryState,
    findUnknownSlug: UseQuerySlicesResult["findUnknownSlug"],
  ) => ApiError | undefined;
}
