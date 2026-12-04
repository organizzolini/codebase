import { useMemo } from "react";

import { useMetricCatalog } from "../../../hooks/metrics/use-metric-layout/hooks/use-metric-catalog/use-metric-catalog";
import { useMetricList } from "../../../hooks/metrics/use-metric-list/use-metric-list";
import { useDefaultFilter } from "../../../hooks/query/use-filter-query/hooks/use-default-filter/use-default-filter";
import { useFilterFields } from "../../../hooks/query/use-filter-strip/hooks/use-filter-fields/use-filter-fields";
import { useFilterTree } from "../../../hooks/query/use-filter-strip/hooks/use-filter-tree/use-filter-tree";
import { useFoldStrip } from "../../../hooks/strips/use-fold-strip/use-fold-strip";
import { isMetricView } from "../../calendar-display/events-calendar/components/calendar-views/calendar-views.utilities";
import { CalendarFilters } from "../calendar-filters/calendar-filters";
import { CalendarGroupStrip } from "../calendar-group-strip/calendar-group-strip";
import {
  createEventGroupFields,
  resolveEventGrouping,
} from "../calendar-group-strip/components/event-group-model/event-group-fields.utilities";
import { parseFoldedStrips } from "../calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities";
import { CalendarPageStrip } from "../calendar-page-strip/calendar-page-strip";
import { CalendarSelectStrip } from "../calendar-select-strip/calendar-select-strip";
import { MetricSelectStrip } from "../calendar-select-strip/components/metric-select-strip/metric-select-strip";
import { CalendarSortStrip } from "../calendar-sort-strip/calendar-sort-strip";
import { CalendarViewStrip } from "../calendar-view-strip/calendar-view-strip";

import type { EventFacet } from "../../calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { CalendarViewName } from "../../calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { EventFilterQuery } from "../calendar-filters/components/event-filter-model/event-filters.types";
import type { ResolvedPreset } from "../calendar-filters/components/presets/presets.types";
import type { EventGroupLevel } from "../calendar-group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { ViewSelection } from "../calendar-view-strip/calendar-view-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/** Facets, view, grouping, filter, their change handlers, and presets. */
export interface CalendarQueryControlsProperties {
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
  /**
   * Drawn first, before Display: the Layout menu.
   */
  layout?: ReactNode;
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
  onSortChange: (sort: readonly GroupSort[] | undefined) => void;
  /** Writes a view's filter, group and sort to the link in one step. */
  onViewChange: (selection: ViewSelection) => void;
  presets: readonly ResolvedPreset[];
  sort: readonly GroupSort[] | undefined;
  view: CalendarViewName;
}

// 🧩 Component

/** Renders what asks the calendar a question, in a row: layout, look, view, paging, selecting, grouping, sorting, then filter. */
export function CalendarQueryControls(
  properties: Readonly<CalendarQueryControlsProperties>,
): ReactNode {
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
    metrics,
    onColumnsChange,
    onFilterChange,
    onFoldChange,
    onGroupingChange,
    onMetricsChange,
    onSortChange,
    onViewChange,
    presets,
    sort,
    view,
  } = properties;

  // 🪝 Hooks
  const { resolveMetrics } = useMetricList();
  const { getDefaultFilter } = useDefaultFilter();
  const { createStripFolds } = useFoldStrip();
  const { toLinkedEventFilter } = useFilterTree();
  const { listFilterFields } = useFilterFields();
  const { catalog } = useMetricCatalog();

  const { fields, folds, grouping, offered } = useMemo(
    () => ({
      ...listFilterFields(facets, view, columns),
      folds: createStripFolds(parseFoldedStrips(fold), onFoldChange),
      grouping: resolveEventGrouping(linked, createEventGroupFields(facets)),
    }),
    [
      columns,
      createStripFolds,
      facets,
      fold,
      linked,
      listFilterFields,
      onFoldChange,
      view,
    ],
  );

  // 🏗 Setup
  // 💪 Handlers
  // ♻️ Lifecycle
  // 🏁 Early Returns
  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-query-controls"
    >
      {layout}
      {display}
      <CalendarViewStrip
        className="contents"
        facets={facets}
        group={isDefaultGrouping === false ? grouping : undefined}
        onSelect={(next) => {
          onViewChange({ ...next, filter: toLinkedEventFilter(next.filter) });
        }}
        query={filter ?? getDefaultFilter(presets)}
        sort={sort}
      />
      <CalendarPageStrip
        className="contents"
        view={view}
      />
      {isMetricView(view) ? (
        <MetricSelectStrip
          className="contents"
          fold={folds.select}
          metrics={resolveMetrics(catalog, view, metrics)}
          onMetricsChange={onMetricsChange}
          view={view}
        />
      ) : (
        <CalendarSelectStrip
          className="contents"
          columns={columns}
          facets={facets}
          fold={folds.select}
          onColumnsChange={onColumnsChange}
          view={view}
        />
      )}
      <CalendarGroupStrip
        className="contents"
        facets={facets}
        fold={folds.group}
        grouping={grouping}
        isDefaultGrouping={isDefaultGrouping}
        onGroupingChange={onGroupingChange}
        view={view}
      />
      <CalendarSortStrip
        className="contents"
        columns={columns}
        facets={facets}
        fold={folds.sort}
        metrics={metrics}
        onSortChange={onSortChange}
        sort={sort}
        view={view}
      />
      <CalendarFilters
        className="contents"
        fields={fields}
        filter={filter}
        fold={folds.filter}
        offeredFields={offered}
        onFilterChange={onFilterChange}
        presets={presets}
      />
    </div>
  );
}
