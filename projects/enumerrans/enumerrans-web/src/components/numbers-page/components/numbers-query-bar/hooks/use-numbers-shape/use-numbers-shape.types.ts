import type {
  Columns,
  NumbersCatalog,
  QueryDefaults,
} from "../../../../numbers-page.types";
import type {
  ApiError,
  QueryCatalogOption,
  QueryState,
  UseQueryCatalogResult,
  UseQuerySlicesResult,
} from "@codebase/presentation";

// 🏷️ Types

/** The numbers' results shape. */
export interface UseNumbersShapeResult {
  /** Makes the shown. */
  toShown: (
    catalog: NumbersCatalog,
    value: QueryState,
    nameOf: UseQueryCatalogResult["nameOf"],
  ) => {
    columns: Columns;
    defaults: QueryDefaults;
    headers: QueryCatalogOption[];
    shown: QueryState;
  };
  /** Makes the unknown error. */
  toUnknownError: (
    catalog: NumbersCatalog,
    value: QueryState,
    findUnknownSlug: UseQuerySlicesResult["findUnknownSlug"],
  ) => ApiError | undefined;
}
