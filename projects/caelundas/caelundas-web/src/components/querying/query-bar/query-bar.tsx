import { useMemo } from "react";

import { useQueryStripBase } from "../../../hooks/query-strip/use-query-strip-base/use-query-strip-base";
import { useFoldQuery } from "../../../hooks/query/use-fold-query/use-fold-query";

import { DisplayStrip } from "./components/display-strip/display-strip";
import { FilterStrip } from "./components/filter-strip/filter-strip";
import { GroupStrip } from "./components/group-strip/group-strip";
import { LayoutStrip } from "./components/layout-strip/layout-strip";
import { PageStrip } from "./components/page-strip/page-strip";
import { SelectStrip } from "./components/select-strip/select-strip";
import { SortStrip } from "./components/sort-strip/sort-strip";
import { ViewStrip } from "./components/view-strip/view-strip";

import type { FacetFieldsFragment } from "../../../graphql/generated/operations";
import type { LayoutName } from "../../../hooks/layout/use-layout-parameters/layout-names.types";
import type { PageData } from "../../calendar/events-calendar/components/events-api/events-api.types";
import type { EventFilterQuery } from "./components/filter-strip/components/event-filter-model/event-filters.types";
import type { FilterDateRange } from "./components/filter-strip/filter-strip.types";
import type { ResolvedView } from "./components/view-strip/components/views/views.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The data and layout the strips ask about. */
export interface QueryBarProperties {
  className?: string;
  /** The days the layout shows, drawn as the Filter strip's date range. */
  date?: FilterDateRange | undefined;
  /** The filter the calendar opens on, which a link naming none stands for. */
  effectiveFilter?: EventFilterQuery | undefined;
  facets: readonly FacetFieldsFragment[];
  layout: LayoutName;
  /** Where the table's page sits; no Page strip without it. */
  page?: null | PageData | undefined;
  views: readonly ResolvedView[];
}

// 🧩 Component

/** Renders what asks the calendar a question, in a row: layout, look, view, paging, selecting, grouping, sorting, then filter. */
export function QueryBar(properties: Readonly<QueryBarProperties>): ReactNode {
  const { className, date, effectiveFilter, facets, layout, page, views } =
    properties;

  // 🪝 Hooks
  const { onChange, value } = useFoldQuery();
  const { createStripFolds } = useQueryStripBase();
  const folds = useMemo(
    () => createStripFolds(value, onChange),
    [createStripFolds, onChange, value],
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
      <LayoutStrip
        className="contents"
        layout={layout}
      />
      <DisplayStrip
        className="contents"
        layout={layout}
      />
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
      <SelectStrip
        className="contents"
        facets={facets}
        fold={folds.select}
        layout={layout}
      />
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
        date={date}
        effectiveFilter={effectiveFilter}
        facets={facets}
        fold={folds.filter}
        layout={layout}
        views={views}
      />
    </div>
  );
}
