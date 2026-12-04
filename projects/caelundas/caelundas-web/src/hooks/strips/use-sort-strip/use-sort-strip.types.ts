import type {
  MetricCatalog,
  MetricDescriptor,
} from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { CalendarViewName } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { EventGroupField } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { SortChipProperties } from "../../../components/calendar-query/calendar-sort-strip/components/sort-chip/sort-chip";
import type { UseSelectScopeResult } from "../use-select-scope/use-select-scope.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * Offers, labels and settles the sorts the sort strip picks.
 */
export interface UseSortStripResult {
  /**
   * The keys groups are ordered by, all or those offered.
   */
  createKeyItems: (keysOffered?: readonly string[]) => CascaderNode[];
  /**
   * The choices the metric layouts offer: the tag order, the name.
   */
  createMetricSortItems: (
    slugs: readonly string[],
    bySlug: ReadonlyMap<string, MetricDescriptor>,
  ) => CascaderNode[];
  /**
   * What a sort's chip does: flip, move left or right, keep only.
   */
  createSortChipActions: (
    sorts: readonly GroupSort[],
    index: number,
    context: Readonly<{
      isDefault: boolean;
      onSortChange: (sort: GroupSort[] | undefined) => void;
    }>,
  ) => Pick<
    SortChipProperties,
    "onFlip" | "onMoveLeft" | "onMoveRight" | "onOnly" | "onRemove"
  >;
  /**
   * The nested choices: the keys groups are ordered by.
   */
  createSortItems: (
    fields: readonly EventGroupField[],
    keysOffered?: readonly string[],
  ) => CascaderNode[];
  /**
   * The choices a view offers: the metric layouts' own.
   */
  createViewSortItems: (
    view: CalendarViewName,
    context: Readonly<{
      columns: readonly string[] | undefined;
      fields: readonly EventGroupField[];
      metrics: readonly string[] | undefined;
      scope: UseSelectScopeResult;
    }>,
    catalog: Readonly<MetricCatalog>,
  ) => CascaderNode[];
  /**
   * The same sorts with the one at an index turned the other.
   */
  flipSortAt: (sorts: readonly GroupSort[], index: number) => GroupSort[];
  /**
   * The symbol that leads a sort's chip: a metric's own icon.
   */
  getSortChipIcon: (
    sort: GroupSort,
    fields: readonly EventGroupField[],
    bySlug: ReadonlyMap<string, MetricDescriptor>,
  ) => ReactNode;
  /**
   * The symbol that leads a sort's chip: its key's icon.
   */
  getSortIcon: (
    sort: GroupSort,
    fields: readonly EventGroupField[],
  ) => ReactNode;
  /**
   * Whether a row can be ticked as a sort.
   */
  isSortChoice: (node: Readonly<CascaderNode>) => boolean;
  /**
   * The name a sort's chip shows: its key's.
   */
  labelSort: (sort: GroupSort, fields: readonly EventGroupField[]) => string;
  /**
   * The name a sort's chip shows: a metric's label, else the sort's.
   */
  labelSortChip: (
    sort: GroupSort,
    fields: readonly EventGroupField[],
    bySlug: ReadonlyMap<string, MetricDescriptor>,
  ) => string;
  /**
   * The names the sorts' chips show, in order.
   */
  listSortNames: (
    sorts: readonly GroupSort[],
    isDefault: boolean,
    context: Readonly<{
      bySlug: ReadonlyMap<string, MetricDescriptor>;
      fields: readonly EventGroupField[];
    }>,
  ) => string[];
  /**
   * The whole name of a tag sort, for its tooltip: its root.
   */
  pathSort: (
    sort: GroupSort,
    fields: readonly EventGroupField[],
  ) => string | undefined;
  /**
   * The sorts after the one at an index is replaced by a.
   */
  replaceSortAt: (
    sorts: readonly GroupSort[],
    index: number,
    picked: string,
  ) => GroupSort[];
  /**
   * The sorts after a list click: sorts still ticked keep their place.
   */
  toSorts: (
    next: readonly string[],
    previous: readonly GroupSort[],
  ) => GroupSort[] | undefined;
  /**
   * The values ticked for sorts: one for each.
   */
  toSortValue: (sorts: readonly GroupSort[]) => string[];
  // TODO: Declare what the hook returns.
}
