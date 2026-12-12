// 🏷️ Types

import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  EventSortLevelInput,
  MetricFieldsFragment,
} from "../../../../../graphql/generated/operations";
import type { ReactNode } from "react";

/**
 * How a sort's facet reads.
 */
export interface UseSortLabelsResult {
  /**
   * The symbol that leads a sort's facet: a metric's own icon, else the sort's.
   */
  getSortFacetIcon: (
    sort: EventSortLevelInput,
    fields: readonly EventGroupField[],
    bySlug: ReadonlyMap<string, MetricFieldsFragment>,
  ) => ReactNode;
  /**
   * The symbol of a sort's key, or for a tag its row's symbol.
   */
  getSortIcon: (
    sort: EventSortLevelInput,
    fields: readonly EventGroupField[],
  ) => ReactNode;
  /**
   * The name of a sort's key, or for a tag its root's, then the tag.
   */
  labelSort: (
    sort: EventSortLevelInput,
    fields: readonly EventGroupField[],
  ) => string;
  /**
   * The name a sort's facet shows: a metric's label, else the sort's.
   */
  labelSortFacet: (
    sort: EventSortLevelInput,
    fields: readonly EventGroupField[],
    bySlug: ReadonlyMap<string, MetricFieldsFragment>,
  ) => string;
  /**
   * The names the sorts' facets show, in order.
   */
  listSortNames: (
    sorts: readonly EventSortLevelInput[],
    isDefault: boolean,
    context: Readonly<{
      bySlug: ReadonlyMap<string, MetricFieldsFragment>;
      fields: readonly EventGroupField[];
    }>,
  ) => string[];
  /**
   * The whole name of a tag sort, for its tooltip.
   */
  pathSort: (
    sort: EventSortLevelInput,
    fields: readonly EventGroupField[],
  ) => string | undefined;
}
