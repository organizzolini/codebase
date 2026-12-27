import type {
  QueryFacetModel,
  QueryFacetSegmentModel,
} from "../../../../../../../../../query-strip/query-strip.types";
import type {
  QueryAttribute,
  QueryFilterRule,
  QueryOperator,
} from "../../../../../../../../query-bar.types";
import type { FilterFacetContext } from "../../../../filter-strip.types";

// 🏷️ Types

/** DOCT:use-text-facet */
export interface UseTextFacetResult {
  isTextRule: (
    options: QueryFilterRule,
    attributes: readonly QueryAttribute[],
  ) => boolean;
  toEditedValues: (values: readonly string[], typed: string) => string[];
  toOperatorSegment: (
    rule: QueryFilterRule,
    context: FilterFacetContext,
    offered: readonly QueryOperator[],
  ) => QueryFacetSegmentModel;
  toTextFacet: (
    rule: QueryFilterRule,
    context: FilterFacetContext,
  ) => QueryFacetModel;
  toValueSegment: (
    rule: QueryFilterRule,
    context: FilterFacetContext,
    panel: Readonly<{ blocked: string | undefined; label: string }>,
  ) => QueryFacetSegmentModel;
}
