import type {
  ApiError,
  QueryCatalogOption,
  QueryState,
} from "@codebase/presentation";
import type { MeandersCatalog } from "../../meanders-page.types";

// 🏷️ Types

/** DOCT:use-results-shape */
export interface UseResultsShapeResult {
  toResultsShape: (
    options: MeandersCatalog,
    options1: {
      grouping: NonNullable<QueryState["grouping"]>;
      selecting: NonNullable<QueryState["selecting"]>;
    },
  ) => { depth: number; headers: QueryCatalogOption[] };
  toUnknownError: (
    catalog: MeandersCatalog,
    value: QueryState,
  ) => ApiError | undefined;
}
