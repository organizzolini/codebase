// 🏷️ Types

import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";
import type { MetricFieldsFragment } from "../../../../../graphql/generated/operations";
import type { ReactNode } from "react";

/**
 * How a sort's chip reads.
 */
export interface UseSortLabelsResult {
  /**
   * The symbol that leads a sort's chip: a metric's own icon, else the sort's.
   */
  getSortChipIcon: (
    sort: GroupSort,
    fields: readonly EventGroupField[],
    bySlug: ReadonlyMap<string, MetricFieldsFragment>,
  ) => ReactNode;
  /**
   * The symbol of a sort's key, or for a tag its row's symbol.
   */
  getSortIcon: (
    sort: GroupSort,
    fields: readonly EventGroupField[],
  ) => ReactNode;
  /**
   * The name of a sort's key, or for a tag its root's, then the tag.
   */
  labelSort: (sort: GroupSort, fields: readonly EventGroupField[]) => string;
  /**
   * The name a sort's chip shows: a metric's label, else the sort's.
   */
  labelSortChip: (
    sort: GroupSort,
    fields: readonly EventGroupField[],
    bySlug: ReadonlyMap<string, MetricFieldsFragment>,
  ) => string;
  /**
   * The names the sorts' chips show, in order.
   */
  listSortNames: (
    sorts: readonly GroupSort[],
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
    sort: GroupSort,
    fields: readonly EventGroupField[],
  ) => string | undefined;
}
