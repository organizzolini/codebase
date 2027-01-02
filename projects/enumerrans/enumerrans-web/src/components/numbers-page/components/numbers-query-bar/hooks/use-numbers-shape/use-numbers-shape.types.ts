import type { Columns, NumbersCatalog } from "../../../../numbers-page.types";
import type {
  ApiError,
  QueryCatalogOption,
  QueryState,
} from "@codebase/presentation";

// 🏷️ Types

/** The numbers' results shape. */
export interface UseNumbersShapeResult {
  /** A changed query as the link keeps it. */
  toLinked: (catalog: NumbersCatalog, next: QueryState) => QueryState;
  /** Makes the shown. */
  toShown: (
    catalog: NumbersCatalog,
    value: QueryState,
  ) => {
    columns: Columns;
    /** How many facets headings nest by. */
    depth: number;
    headers: QueryCatalogOption[];
    shown: QueryState;
  };
  /** Makes the unknown error. */
  toUnknownError: (
    catalog: NumbersCatalog,
    value: QueryState,
  ) => ApiError | undefined;
  /** The link's query, with what its view sets where it names nothing itself. */
  toViewed: (views: NumbersCatalog["views"], value: QueryState) => QueryState;
}
