import { useMemo } from "react";

import { isMetricLayout } from "../../../hooks/use-layout-params/layout-names.utilities";
import { useMetricCatalog } from "../../../hooks/use-metric-layout/hooks/use-metric-catalog/use-metric-catalog";
import { getDefaultFilter } from "../../../hooks/use-query-params/hooks/use-filter-query/use-filter-query.utilities";
import { resolveMetrics } from "../../layouts/metrics/metrics.utilities";

import { createEventFilterFields } from "./components/filter-strip/components/event-filter-model/event-filter-fields.utilities";
import { toLinkedEventFilter } from "./components/filter-strip/components/event-filter-model/event-filter-tree.utilities";
import { FilterStrip } from "./components/filter-strip/filter-strip";
import {
  createEventGroupFields,
  resolveEventGrouping,
} from "./components/group-strip/components/event-group-model/event-group-fields.utilities";
import { GroupStrip } from "./components/group-strip/group-strip";
import { PageStrip } from "./components/page-strip/page-strip";
import {
  createStripFolds,
  parseFoldedStrips,
} from "./components/query-strip-base/query-strip-base.utilities";
import { MetricSelectStrip } from "./components/select-strip/components/metric-select-strip/metric-select-strip";
import { SelectStrip } from "./components/select-strip/select-strip";
import {
  getSelectedColumnIds,
  restrictFilterFields,
} from "./components/select-strip/select-strip-scope.utilities";
import { SortStrip } from "./components/sort-strip/sort-strip";
import { ViewStrip } from "./components/view-strip/view-strip";

import type { LayoutName } from "../../../hooks/use-layout-params/layout-names.types";
import type { EventFacet } from "../../calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { PageData } from "../../calendar/events-calendar/components/events-api/events-api.types";
import type { EventFilterQuery } from "./components/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGroupLevel } from "./components/group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "./components/group-strip/components/event-group-tree/event-group-tree.types";
import type { ResolvedView } from "./components/view-strip/components/views/views.types";
import type { ViewSelection } from "./components/view-strip/view-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/** Facets, layout, grouping, filter, their change handlers, and views. */
export interface QueryBarProperties {
  className?: string;
  columns?: readonly string[] | undefined;
  /**
   * Drawn after Layout, before View: the Display menu.
   */
  display?: ReactNode;
  facets: readonly EventFacet[];
  filter: EventFilterQuery | undefined;
  /** The strips the link folds, comma-separated; none when absent. */
  fold?: string | undefined;
  /**
   * The levels the link names, which the strips resolve against the facets themselves, so they follow the link while a reload runs.
   */
  grouping: readonly EventGroupLevel[];
  /** Whether the link names no grouping. */
  isDefaultGrouping?: boolean | undefined;
  layout: LayoutName;
  /**
   * Drawn first, before Display: the Layout menu.
   */
  layoutStrip?: ReactNode;
  /**
   * The metrics the Charts and Totals layouts measure; their defaults when absent.
   */
  metrics?: readonly string[] | undefined;
  onColumnsChange: (columns: readonly string[] | undefined) => void;
  onFilterChange: (filter: EventFilterQuery) => void;
  /** Writes the folded strips to the link; the strips do not fold when absent. */
  onFoldChange?: ((fold: string | undefined) => void) | undefined;
  onGroupingChange: (grouping: EventGroupLevel[]) => void;
  onMetricsChange?:
    | ((metrics: readonly string[] | undefined) => void)
    | undefined;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSortChange: (sort: readonly GroupSort[] | undefined) => void;
  /** Writes a view's filter, group and sort to the link in one step. */
  onViewChange: (selection: ViewSelection) => void;
  /** Where the table's page sits; no Page strip without it. */
  page?: null | PageData | undefined;
  sort: readonly GroupSort[] | undefined;
  views: readonly ResolvedView[];
}

// 🧩 Component

/** Renders what asks the calendar a question, in a row: layout, look, view, paging, selecting, grouping, sorting, then filter. */
export function QueryBar(properties: Readonly<QueryBarProperties>): ReactNode {
  const {
    className,
    columns,
    display,
    facets,
    filter,
    fold,
    grouping: linked,
    isDefaultGrouping,
    layout,
    layoutStrip,
    metrics,
    onColumnsChange,
    onFilterChange,
    onFoldChange,
    onGroupingChange,
    onMetricsChange,
    onSortChange,
    onViewChange,
    sort,
    views,
  } = properties;

  // 🪝 Hooks
  const { catalog } = useMetricCatalog();
  const { fields, offered } = useMemo(() => {
    const all = createEventFilterFields(facets);

    return {
      fields: all,
      offered:
        layout === "table"
          ? restrictFilterFields(all, getSelectedColumnIds(columns))
          : all,
    };
  }, [columns, facets, layout]);
  const grouping = useMemo(
    () => resolveEventGrouping(linked, createEventGroupFields(facets)),
    [facets, linked],
  );
  const folds = useMemo(
    () => createStripFolds(parseFoldedStrips(fold), onFoldChange),
    [fold, onFoldChange],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-bar"
    >
      {layoutStrip}
      {display}
      <ViewStrip
        className="contents"
        facets={facets}
        group={isDefaultGrouping === false ? grouping : undefined}
        onSelect={(next) => {
          onViewChange({ ...next, filter: toLinkedEventFilter(next.filter) });
        }}
        query={filter ?? getDefaultFilter(views)}
        sort={sort}
      />
      <PageStrip
        className="contents"
        layout={layout}
        onPageChange={properties.onPageChange}
        onSizeChange={properties.onPageSizeChange}
        page={properties.page}
      />
      {isMetricLayout(layout) ? (
        <MetricSelectStrip
          className="contents"
          fold={folds.select}
          layout={layout}
          metrics={resolveMetrics(catalog, layout, metrics)}
          onMetricsChange={onMetricsChange}
        />
      ) : (
        <SelectStrip
          className="contents"
          columns={columns}
          facets={facets}
          fold={folds.select}
          layout={layout}
          onColumnsChange={onColumnsChange}
        />
      )}
      <GroupStrip
        className="contents"
        facets={facets}
        fold={folds.group}
        grouping={grouping}
        isDefaultGrouping={isDefaultGrouping}
        layout={layout}
        onGroupingChange={onGroupingChange}
      />
      <SortStrip
        className="contents"
        columns={columns}
        facets={facets}
        fold={folds.sort}
        layout={layout}
        metrics={metrics}
        onSortChange={onSortChange}
        sort={sort}
      />
      <FilterStrip
        className="contents"
        fields={fields}
        filter={filter}
        fold={folds.filter}
        offeredFields={offered}
        onFilterChange={onFilterChange}
        views={views}
      />
    </div>
  );
}
