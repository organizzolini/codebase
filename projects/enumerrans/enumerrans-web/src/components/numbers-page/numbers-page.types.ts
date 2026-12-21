import type { CatalogQuery } from "../../graphql/generated/operations";

// 🏷️ Types

/** The catalog as the API sends it. */
export type ApiCatalog = CatalogQuery["catalog"];
