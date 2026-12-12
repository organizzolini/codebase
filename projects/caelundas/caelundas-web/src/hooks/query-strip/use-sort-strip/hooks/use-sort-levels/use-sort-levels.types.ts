// 🏷️ Types

import type { MetricCatalog } from "../../../../../components/layouts/metrics/metrics.types";
import type {
  EventSortLevelInput,
  MetricFieldsFragment,
  SortKey,
} from "../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../layout/use-layout-parameters/layout-names.types";
import type { QueryFacetEllipsisCapabilities } from "../../../use-query-facet-ellipsis/use-query-facet-ellipsis.types";
import type { CascaderNode } from "@codebase/presentation";

/**
 * How the sort strip reads and writes its sorts.
 */
export interface UseSortLevelsResult {
  /**
   * The keys groups are ordered by, all or those offered.
   */
  createKeyItems: (keysOffered?: readonly SortKey[]) => CascaderNode[];
  /**
   * The choices a layout offers.
   */
  createLayoutSortItems: (
    layout: LayoutName,
    context: Readonly<{
      columns: readonly string[] | undefined;
      metrics: readonly string[] | undefined;
      tags: readonly CascaderNode[];
    }>,
    catalog: Readonly<MetricCatalog>,
  ) => CascaderNode[];
  /**
   * The choices the metric layouts offer.
   */
  createMetricSortItems: (
    slugs: readonly string[],
    bySlug: ReadonlyMap<string, MetricFieldsFragment>,
  ) => CascaderNode[];
  /**
   * What a sort's facet does: flip, move, keep only, or remove.
   */
  createSortFacetActions: (
    sorts: readonly EventSortLevelInput[],
    index: number,
    context: Readonly<{
      isDefault: boolean;
      onSortChange: (sort: EventSortLevelInput[]) => void;
    }>,
  ) => Pick<
    QueryFacetEllipsisCapabilities,
    "onMoveLeft" | "onMoveRight" | "onOnly" | "onRemove" | "onReverse"
  >;
  /**
   * The nested choices: the keys, the tag order holding each tag root.
   */
  createSortItems: (
    tags: readonly CascaderNode[],
    keysOffered?: readonly SortKey[],
  ) => CascaderNode[];
  /**
   * The same sorts with the one at an index turned the other way round.
   */
  flipSortAt: (
    sorts: readonly EventSortLevelInput[],
    index: number,
  ) => EventSortLevelInput[];
  /**
   * Whether a row can be ticked as a sort.
   */
  isSortChoice: (node: Readonly<CascaderNode>) => boolean;
  /**
   * The sorts after one at an index is replaced by a picked value.
   */
  replaceSortAt: (
    sorts: readonly EventSortLevelInput[],
    index: number,
    picked: string,
  ) => EventSortLevelInput[];
  /**
   * The sorts after a list click, none when empty.
   */
  toSorts: (
    next: readonly string[],
    previous: readonly EventSortLevelInput[],
  ) => EventSortLevelInput[];
  /**
   * The values ticked for sorts: one for each.
   */
  toSortValue: (sorts: readonly EventSortLevelInput[]) => string[];
}
