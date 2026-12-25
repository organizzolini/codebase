import type {
  QueryMenuLimit,
  QueryMenuNode,
} from "../../../../../query-menu-tree/query-menu-tree.types";
import type { QueryFacetOptions } from "../../../../../query-strip/query-strip.types";
import type {
  QueryCatalog,
  QueryFilterRule,
  QueryRangeFilter,
  QueryRangeLimits,
} from "../../../../query-bar.types";
import type { TextPanelProperties } from "./components/text-panel/text-panel";
import type { ReactElement } from "react";

// 🏷️ Types

/** What one rule's facet reads, and how it writes rules. */
export interface FilterFacetContext {
  catalog: QueryCatalog;
  failedAttributes: readonly string[];
  index: number;
  /**
   * Whether the rule is all that meets a required filter.
   */
  isKept: boolean;
  onLoadOptions: ((attribute: string) => void) | undefined;
  onRules: (rules: readonly QueryFilterRule[]) => void;
  /**
   * The ellipsis options every facet has.
   */
  options: QueryFacetOptions;
  renderPanel: (
    range: {
      bounds: QueryRangeFilter;
      limits: QueryRangeLimits | undefined;
    },
    toBlocked: (outside: boolean) => string | undefined,
    onApply: (bounds: QueryRangeFilter) => void,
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
    toNext: (added: readonly string[]) => readonly QueryFilterRule[],
  ) => QueryMenuLimit | undefined;
}
