import type {
  ApiError,
  QueryCatalogOption,
  QueryState,
} from "@codebase/presentation";
import type {
  Columns,
  NumbersCatalog,
  QueryDefaults,
} from "../../../../numbers-page.types";

// 🏷️ Types

/** DOCT:use-numbers-shape */
export interface UseNumbersShapeResult {
  toQueryDefaults: (
    catalog: NumbersCatalog,
    value: QueryState,
  ) => QueryDefaults;
  toShown: (
    catalog: NumbersCatalog,
    value: QueryState,
  ) => {
    columns: Columns;
    defaults: QueryDefaults;
    headers: QueryCatalogOption[];
    shown: QueryState;
  };
  toTableColumns: (
    catalog: NumbersCatalog,
    options1: Columns,
  ) => QueryCatalogOption[];
  toUnknownError: (
    catalog: NumbersCatalog,
    value: QueryState,
  ) => ApiError | undefined;
}
