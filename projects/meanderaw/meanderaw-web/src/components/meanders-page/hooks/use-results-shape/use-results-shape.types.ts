import type { MeandersCatalog } from "../../meanders-page.types";
import type {
  ApiError,
  QueryCatalogOption,
  QueryState,
} from "@codebase/presentation";

// 🏷️ Types

/** The results' shape. */
export interface UseResultsShapeResult {
  /** Makes the results shape. */
  toResultsShape: (
    options: MeandersCatalog,
    options1: {
      grouping: NonNullable<QueryState["grouping"]>;
      selecting: NonNullable<QueryState["selecting"]>;
    },
  ) => { depth: number; headers: QueryCatalogOption[] };
  /** Makes the unknown error. */
  toUnknownError: (
    catalog: MeandersCatalog,
    value: QueryState,
  ) => ApiError | undefined;
}
