import type {
  QueryMenuLimit,
  QueryMenuNode,
} from "../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryFacetOptions,
  QueryMenuModel,
} from "../../../query-strip/query-strip.types";
import type {
  QueryCatalog,
  QueryFilterRule,
  QueryRangeBounds,
} from "../../query-bar.types";
import type { TextPanelProperties } from "./components/text-panel/text-panel";
import type { ReactElement } from "react";

// 🏷️ Types

/** What one rule's facet reads, and how it writes rules. */
export interface FilterFacetContext {
  catalog: QueryCatalog;
  failedGroups: readonly string[];
  index: number;
  onLoadFilters: ((group: string) => void) | undefined;
  onRules: (rules: readonly QueryFilterRule[]) => void;
  /**
   * The ellipsis options every facet has.
   */
  options: QueryFacetOptions;
  renderPanel: (
    bounds: QueryRangeBounds,
    blocked: string | undefined,
    onApply: (bounds: QueryRangeBounds) => void,
  ) => ReactElement;
  renderTextPanel: (properties: TextPanelProperties) => ReactElement;
  rules: readonly QueryFilterRule[];
  /**
   * The attributes a rule can move to.
   */
  targets: readonly QueryMenuNode[];
  /**
   * The rules that compare text.
   */
  texts: ReadonlySet<QueryFilterRule>;
  /**
   * What disables the picks whose rules would pass the cap.
   */
  toLimit: (
    toNext: (value: string) => readonly QueryFilterRule[],
  ) => QueryMenuLimit | undefined;
  /**
   * The menu that moves a rule, for facets built elsewhere.
   */
  toMenu: (
    rule: QueryFilterRule,
    context: FilterFacetContext,
  ) => QueryMenuModel;
}
