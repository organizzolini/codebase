import type { MeandersCatalog } from "../../meanders-page.types";
import type {
  Attribute,
  QueryCatalogOption,
  QueryState,
} from "@codebase/presentation";

// 🏷️ Types

/** The meanders' views. */
export interface UseMeandersViewsResult {
  /** Makes the view attribute. */
  toViewAttribute: (options: MeandersCatalog) => Attribute | undefined;
  /** Makes the views. */
  toViews: (
    catalog: MeandersCatalog,
    value: QueryState,
  ) => QueryCatalogOption[];
}
