import type { Columns, NumbersCatalog } from "../../../../numbers-page.types";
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
  /** A changed query as the link keeps it, given the view it still shows. */
  toLinked: (
    views: NumbersCatalog["views"],
    next: QueryState,
    shownView: string | undefined,
  ) => QueryState;
  /** Makes the shown. */
  toShown: (
    catalog: NumbersCatalog,
    value: QueryState,
    nameOf: UseQueryCatalogResult["nameOf"],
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
    findUnknownSlug: UseQuerySlicesResult["findUnknownSlug"],
  ) => ApiError | undefined;
  /** The link's query, with what its view sets where it names nothing itself. */
  toViewed: (views: NumbersCatalog["views"], value: QueryState) => QueryState;
}
