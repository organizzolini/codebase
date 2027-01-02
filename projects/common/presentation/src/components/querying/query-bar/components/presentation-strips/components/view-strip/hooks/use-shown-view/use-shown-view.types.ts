import type {
  QueryFilterRule,
  QueryState,
} from "../../../../../../../query-link/components/query-language/query-language.types";
import type { UseQueryCatalogResult } from "../../../../../../../query-link/hooks/use-query-catalog/use-query-catalog.types";
import type { UseMenuKeysResult } from "../../../../../../../query-menu-tree/hooks/use-menu-keys/use-menu-keys.types";
import type {
  QueryCatalogNodeOption,
  QueryCatalogOption,
} from "../../../../../../query-bar.types";

// 🏷️ Types

/** The catalog's views. */
export interface UseShownViewResult {
  findMatchingView: (
    views: readonly Pick<QueryCatalogOption, "query" | "slug">[],
    value: Pick<QueryState, "filtering" | "grouping" | "sorting">,
  ) => string | undefined;
  toLinkedViews: (
    value: QueryState,
    views: readonly QueryCatalogOption[],
    linking: Readonly<{
      isModified: UseMenuKeysResult["isModified"];
      required: ReadonlySet<QueryFilterRule>;
      setSlice: UseQueryCatalogResult["setSlice"];
      toHref: ((next: QueryState) => string) | undefined;
    }>,
  ) => QueryCatalogNodeOption[];
  toShownView: (
    views: readonly QueryCatalogOption[],
    value: QueryState,
    shown: Readonly<{
      findOption: UseQueryCatalogResult["findOption"];
      required: ReadonlySet<QueryFilterRule>;
    }>,
  ) => string | undefined;
  toViewed: (
    value: QueryState,
    view: QueryCatalogOption | undefined,
    required: ReadonlySet<QueryFilterRule>,
  ) => QueryState;
}
