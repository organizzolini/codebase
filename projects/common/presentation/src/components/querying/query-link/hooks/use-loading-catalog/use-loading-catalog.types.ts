import type { Attribute } from "../../../query-bar/components/attribute-menu/attribute-menu.types";
import type { QueryCatalog } from "../../../query-bar/query-bar.types";
import type { QueryState } from "../../components/query-language/query-language.types";

// 🏷️ Types

/** What each slug is picked as; a value is `of` its attribute. */
export type NamedPicks = Map<string, Partial<Attribute> & { of?: string }>;

/** What the loading catalog hook gives. */
export interface UseLoadingCatalogResult {
  /** The catalog a bar takes until its attributes are read. */
  toLoadingCatalog: <TCatalog extends QueryCatalog>(
    catalog: TCatalog,
    query: Partial<QueryState>,
  ) => TCatalog;
}
