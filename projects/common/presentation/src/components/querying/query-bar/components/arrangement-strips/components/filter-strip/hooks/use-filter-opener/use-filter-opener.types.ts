import type { QueryMenuNode } from "../../../../../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryAttributeRow,
  QueryCatalog,
  QueryFilterRule,
} from "../../../../../../query-bar.types";
import type { FilterFacetContext } from "../../filter-strip.types";

// 🏷️ Types

/** DOCT:use-filter-opener */
export interface UseFilterOpenerResult {
  toOpener: (
    catalog: QueryCatalog,
    rules: readonly QueryFilterRule[],
    rows: readonly QueryAttributeRow[],
  ) => {
    items: QueryMenuNode[];
    picked: string[];
    targets: QueryMenuNode[];
    texts: ReadonlySet<QueryFilterRule>;
    toKept: (
      index: number,
      next: readonly QueryFilterRule[],
    ) => QueryFilterRule[];
    toLimit: FilterFacetContext["toLimit"];
    toPicked: (toggled: readonly string[]) => QueryFilterRule[];
    /** The attributes whose numbers are compared in words. */
    worded: ReadonlySet<string>;
  };
  toPickedValues: (
    rules: readonly QueryFilterRule[],
    texts: ReadonlySet<QueryFilterRule>,
  ) => string[];
}
