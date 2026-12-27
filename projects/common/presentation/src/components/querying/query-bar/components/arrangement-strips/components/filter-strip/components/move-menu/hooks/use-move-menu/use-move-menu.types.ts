import type { QueryMenuNode } from "../../../../../../../../../query-menu-tree/query-menu-tree.types";
import type { QueryMenuModel } from "../../../../../../../../../query-strip/query-strip.types";
import type {
  QueryAttribute,
  QueryFilterRule,
  QueryOperator,
  QueryRangeFilter,
} from "../../../../../../../../query-bar.types";
import type { FilterFacetContext } from "../../../../filter-strip.types";

// 🏷️ Types

/** DOCT:use-move-menu */
export interface UseMoveMenuResult {
  listTextOperators: (attribute: QueryAttribute | undefined) => QueryOperator[];
  toDiscreteRule: (
    field: string,
    values: readonly string[],
    negated?: boolean,
  ) => QueryFilterRule;
  toKindBranch: (
    label: string,
    value: string,
    children: QueryMenuNode[],
  ) => QueryMenuNode;
  toMoveMenu: (
    rule: QueryFilterRule,
    context: FilterFacetContext,
  ) => QueryMenuModel;
  toNumberRule: (
    field: string,
    attribute: QueryAttribute | undefined,
  ) => QueryFilterRule;
  toRangeBounds: (options: QueryFilterRule) => QueryRangeFilter;
  toRangeRule: (field: string, options1?: QueryRangeFilter) => QueryFilterRule;
  toReplacedRules: (
    rules: readonly QueryFilterRule[],
    index: number,
    rule: QueryFilterRule,
  ) => QueryFilterRule[];
  toTextRule: (
    field: string,
    offered: readonly QueryOperator[],
    replaced?: QueryFilterRule,
  ) => QueryFilterRule;
  toWithEither: (
    rules: readonly QueryFilterRule[],
    index: number,
    next: readonly QueryFilterRule[],
  ) => QueryFilterRule[];
  toWithoutKind: (
    rules: readonly QueryFilterRule[],
    attribute: QueryAttribute | undefined,
    options2: Readonly<{ field: string; isText: boolean }>,
  ) => QueryFilterRule[];
}
