// 🏷️ Types

import type { StripChipProperties } from "../../../components/controls/chip/components/strip-chip/strip-chip";
import type { MetricCatalog } from "../../../components/layouts/metrics/metrics.types";
import type { EventGroupField } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";
import type { MetricFieldsFragment } from "../../../graphql/generated/operations";
import type { LayoutName } from "../../layout/use-layout-parameters/layout-names.types";
import type { CascaderNode } from "@codebase/presentation";

/**
 * How the sort strip reads and writes its sorts.
 */
export interface UseSortStripResult {
  /**
   * The keys groups are ordered by, all or those offered.
   */
  createKeyItems: (keysOffered?: readonly string[]) => CascaderNode[];
  /**
   * The choices a layout offers.
   */
  createLayoutSortItems: (
    layout: LayoutName,
    context: Readonly<{
      columns: readonly string[] | undefined;
      fields: readonly EventGroupField[];
      metrics: readonly string[] | undefined;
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
   * What a sort's chip does: flip, move, keep only, or remove.
   */
  createSortChipActions: (
    sorts: readonly GroupSort[],
    index: number,
    context: Readonly<{
      isDefault: boolean;
      onSortChange: (sort: GroupSort[] | undefined) => void;
    }>,
  ) => Pick<
    StripChipProperties,
    "onMoveLeft" | "onMoveRight" | "onOnly" | "onRemove" | "onReverse"
  >;
  /**
   * The nested choices: the keys, the tag order holding each tag root.
   */
  createSortItems: (
    fields: readonly EventGroupField[],
    keysOffered?: readonly string[],
  ) => CascaderNode[];
  /**
   * The same sorts with the one at an index turned the other way round.
   */
  flipSortAt: (sorts: readonly GroupSort[], index: number) => GroupSort[];
  /**
   * Whether a row can be ticked as a sort.
   */
  isSortChoice: (node: Readonly<CascaderNode>) => boolean;
  /**
   * The sorts after one at an index is replaced by a picked value.
   */
  replaceSortAt: (
    sorts: readonly GroupSort[],
    index: number,
    picked: string,
  ) => GroupSort[];
  /**
   * The sorts after a list click, or none for the default.
   */
  toSorts: (
    next: readonly string[],
    previous: readonly GroupSort[],
  ) => GroupSort[] | undefined;
  /**
   * The values ticked for sorts: one for each.
   */
  toSortValue: (sorts: readonly GroupSort[]) => string[];
}
