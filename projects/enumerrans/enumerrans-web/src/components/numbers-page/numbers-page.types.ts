import type { CatalogQuery } from "../../graphql/generated/operations";
import type { QueryCatalog, QueryCatalogOption } from "@codebase/presentation";

// 🏷️ Types

/** The catalog as the API sends it. */
export type ApiCatalog = CatalogQuery["catalog"];

/** The query bar's catalog, its views knowing their levels. */
export interface NumbersCatalog extends QueryCatalog {
  views: readonly NumbersCatalogView[];
}

/** A view the query bar offers, with the levels it nests by. */
export interface NumbersCatalogView extends QueryCatalogOption {
  grouping: readonly string[];
}
