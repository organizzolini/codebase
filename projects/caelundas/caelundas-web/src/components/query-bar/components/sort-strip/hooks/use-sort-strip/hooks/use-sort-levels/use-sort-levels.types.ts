// 🏷️ Types

import type { MetricFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { MetricCatalog } from "../../../../../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type { LayoutName } from "../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { QueryFacetEllipsisCapabilities } from "../../../../../query-strip/components/query-facet/components/query-facet-ellipsis/hooks/use-query-facet-ellipsis/use-query-facet-ellipsis.types";
import type {
  QuerySortKey,
  QuerySortLevel,
} from "../../../../sort-strip.types";
import type { CascaderNode } from "@codebase/presentation";

/**
 * How the sort strip reads and writes its sorts.
 */
export interface UseSortLevelsResult {
  /**
   * The keys groups are ordered by, all or those offered.
   */
  createKeyItems: (keysOffered?: readonly QuerySortKey[]) => CascaderNode[];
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
    sorts: readonly QuerySortLevel[],
    index: number,
    context: Readonly<{
      isDefault: boolean;
      onSortChange: (sort: QuerySortLevel[]) => void;
    }>,
  ) => Pick<
    QueryFacetEllipsisCapabilities,
    "onMoveLeft" | "onMoveRight" | "onOnly" | "onRemove" | "onReverse"
  >;
  /**
   * The nested choices: the keys, the tag order holding each tag field.
   */
  createSortItems: (
    tags: readonly CascaderNode[],
    keysOffered?: readonly QuerySortKey[],
  ) => CascaderNode[];
  /**
   * The same sorts with the one at an index turned the other way round.
   */
  flipSortAt: (
    sorts: readonly QuerySortLevel[],
    index: number,
  ) => QuerySortLevel[];
  /**
   * Whether a row can be ticked as a sort.
   */
  isSortChoice: (node: Readonly<CascaderNode>) => boolean;
  /**
   * The sorts after one at an index is replaced by a picked value.
   */
  replaceSortAt: (
    sorts: readonly QuerySortLevel[],
    index: number,
    picked: string,
  ) => QuerySortLevel[];
  /**
   * The sorts after a list click, none when empty.
   */
  toSorts: (
    next: readonly string[],
    previous: readonly QuerySortLevel[],
  ) => QuerySortLevel[];
  /**
   * The values ticked for sorts: one for each.
   */
  toSortValue: (sorts: readonly QuerySortLevel[]) => string[];
}
