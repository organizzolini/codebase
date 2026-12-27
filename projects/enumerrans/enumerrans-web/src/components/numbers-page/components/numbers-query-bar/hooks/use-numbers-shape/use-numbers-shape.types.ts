import type {
  Columns,
  NumbersCatalog,
  QueryDefaults,
} from "../../../../numbers-page.types";
import type {
  ApiError,
  QueryCatalogOption,
  QueryState,
} from "@codebase/presentation";

// 🏷️ Types

/** The numbers' results shape. */
export interface UseNumbersShapeResult {
  /** Makes the columns. */
  toColumns: (
    catalog: NumbersCatalog,
    selecting: QueryState["selecting"],
  ) => Columns;
  /** Makes the grouping levels. */
  toGroupingLevels: (
    catalog: NumbersCatalog,
    value: QueryState,
  ) => readonly string[];
  /** Makes the query defaults. */
  toQueryDefaults: (
    catalog: NumbersCatalog,
    value: QueryState,
  ) => QueryDefaults;
  /** Makes the shown. */
  toShown: (
    catalog: NumbersCatalog,
    value: QueryState,
  ) => {
    columns: Columns;
    defaults: QueryDefaults;
    headers: QueryCatalogOption[];
    shown: QueryState;
  };
  /** Makes the table columns. */
  toTableColumns: (
    catalog: NumbersCatalog,
    options1: Columns,
  ) => QueryCatalogOption[];
  /** Makes the unknown error. */
  toUnknownError: (
    catalog: NumbersCatalog,
    value: QueryState,
  ) => ApiError | undefined;
}
