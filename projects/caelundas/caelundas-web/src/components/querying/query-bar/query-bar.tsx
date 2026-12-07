import { useMemo } from "react";

import { isMetricLayout } from "../../../hooks/layout/use-layout-parameters/layout-names.utilities";
import { useFolding } from "../../../hooks/params/use-query-parameters/hooks/use-folding/use-folding";
import { useQueryStripBase } from "../../../hooks/query-strip/use-query-strip-base/use-query-strip-base";

import { FilterStrip } from "./components/filter-strip/filter-strip";
import { GroupStrip } from "./components/group-strip/group-strip";
import { PageStrip } from "./components/page-strip/page-strip";
import { parseFoldedStrips } from "./components/query-strip-base/query-strip-base.utilities";
import { MetricSelectStrip } from "./components/select-strip/components/metric-select-strip/metric-select-strip";
import { SelectStrip } from "./components/select-strip/select-strip";
import { SortStrip } from "./components/sort-strip/sort-strip";
import { ViewStrip } from "./components/view-strip/view-strip";

import type { FacetFieldsFragment } from "../../../graphql/generated/operations";
import type { LayoutName } from "../../../hooks/layout/use-layout-parameters/layout-names.types";
import type { PageData } from "../../calendar/events-calendar/components/events-api/events-api.types";
import type { EventFilterQuery } from "./components/filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "./components/view-strip/components/views/views.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The data and layout the strips ask about. */
export interface QueryBarProperties {
  className?: string;
  /**
   * Drawn after Layout, before View: the Display menu.
   */
  display?: ReactNode;
  /** The filter the calendar opens on, which a link naming none stands for. */
  effectiveFilter?: EventFilterQuery | undefined;
  facets: readonly FacetFieldsFragment[];
  layout: LayoutName;
  /**
   * Drawn first, before Display: the Layout menu.
   */
  layoutStrip?: ReactNode;
  /** Where the table's page sits; no Page strip without it. */
  page?: null | PageData | undefined;
  views: readonly ResolvedView[];
}

// 🧩 Component

/** Renders what asks the calendar a question, in a row: layout, look, view, paging, selecting, grouping, sorting, then filter. */
export function QueryBar(properties: Readonly<QueryBarProperties>): ReactNode {
  const {
    className,
    display,
    effectiveFilter,
    facets,
    layout,
    layoutStrip,
    page,
    views,
  } = properties;

  // 🪝 Hooks
  const { fold, handleFoldChange } = useFolding();
  const { createStripFolds } = useQueryStripBase();
  const folds = useMemo(
    () => createStripFolds(parseFoldedStrips(fold), handleFoldChange),
    [createStripFolds, fold, handleFoldChange],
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
        effectiveFilter={effectiveFilter}
        facets={facets}
      />
      <PageStrip
        className="contents"
        layout={layout}
        page={page}
      />
      {isMetricLayout(layout) ? (
        <MetricSelectStrip
          className="contents"
          fold={folds.select}
          layout={layout}
        />
      ) : (
        <SelectStrip
          className="contents"
          facets={facets}
          fold={folds.select}
          layout={layout}
        />
      )}
      <GroupStrip
        className="contents"
        effectiveFilter={effectiveFilter}
        facets={facets}
        fold={folds.group}
        layout={layout}
      />
      <SortStrip
        className="contents"
        facets={facets}
        fold={folds.sort}
        layout={layout}
      />
      <FilterStrip
        className="contents"
        effectiveFilter={effectiveFilter}
        facets={facets}
        fold={folds.filter}
        layout={layout}
        views={views}
      />
    </div>
  );
}
